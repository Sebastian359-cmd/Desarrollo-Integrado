import { Component, OnInit, computed, output, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { catchError, forkJoin, of } from 'rxjs';
import { Compra, DetalleCompra } from '../../../models/compra.model';
import { Evento } from '../../../models/evento.model';
import { Usuario } from '../../../models/usuario.model';
import { CompraService } from '../../../services/compra.service';
import { EventoService } from '../../../services/evento.service';
import { UsuarioService } from '../../../services/usuario.service';

type Periodo = 7 | 30 | 90;

interface PuntoDia {
  fecha: string; // yyyy-mm-dd
  entradas: number;
  ingresos: number;
  compras: number;
}

interface Kpi {
  valor: number;
  variacion: number | null;
  serie: number[];
}

const COLORES = ['#F030A0', '#8040E0', '#4060F0', '#22C58B', '#F0A030', '#6b6878'];

// Medidas del gráfico de línea (unidades del viewBox)
const ANCHO = 640;
const ALTO = 250;
const M_IZQ = 46;
const M_DER = 16;
const M_SUP = 14;
const M_INF = 30;

@Component({
  selector: 'app-dashboard',
  imports: [DecimalPipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  crearEvento = output<void>();
  verEventos = output<void>();

  readonly colores = COLORES;
  readonly ancho = ANCHO;
  readonly alto = ALTO;
  readonly mIzq = M_IZQ;
  readonly mDer = M_DER;

  compras = signal<Compra[]>([]);
  detalles = signal<DetalleCompra[]>([]);
  usuarios = signal<Usuario[]>([]);
  eventos = signal<Evento[]>([]);
  cargando = signal(true);
  error = signal<string | null>(null);
  periodo = signal<Periodo>(30);
  puntoActivo = signal<number | null>(null);
  segmentoActivo = signal<number | null>(null);

  private readonly hoy = this.isoLocal(new Date());

  // ── Datos base ──

  private comprasPagadas = computed(() =>
    this.compras().filter((c) => (c.estado ?? '').toUpperCase() === 'PAGADA')
  );

  private detallesPagados = computed(() => {
    const ids = new Set(this.comprasPagadas().map((c) => c.id));
    return this.detalles().filter((d) => d.compra && ids.has(d.compra.id));
  });

  /** Serie diaria para los últimos 2 × periodo días (periodo actual + anterior para comparar). */
  private serieCompleta = computed<PuntoDia[]>(() => {
    const dias = this.periodo() * 2;
    const mapa = new Map<string, PuntoDia>();
    const base = new Date();
    for (let i = dias - 1; i >= 0; i--) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - i);
      const f = this.isoLocal(d);
      mapa.set(f, { fecha: f, entradas: 0, ingresos: 0, compras: 0 });
    }
    for (const c of this.comprasPagadas()) {
      const p = mapa.get(this.diaDe(c.fechaCompra));
      if (p) {
        p.compras += 1;
        p.ingresos += Number(c.total ?? 0);
      }
    }
    for (const d of this.detallesPagados()) {
      const p = mapa.get(this.diaDe(d.compra.fechaCompra));
      if (p) p.entradas += Number(d.cantidad ?? 0);
    }
    return Array.from(mapa.values());
  });

  serie = computed(() => this.serieCompleta().slice(this.periodo()));
  private serieAnterior = computed(() => this.serieCompleta().slice(0, this.periodo()));

  rangoTexto = computed(() => {
    const s = this.serie();
    return s.length ? `${this.fechaLarga(s[0].fecha)} – ${this.fechaLarga(s[s.length - 1].fecha)}` : '';
  });

  // ── KPIs ──

  kpis = computed(() => {
    const actual = this.serie();
    const previo = this.serieAnterior();
    const suma = (lista: PuntoDia[], k: keyof Omit<PuntoDia, 'fecha'>) => lista.reduce((a, p) => a + p[k], 0);
    const kpi = (k: keyof Omit<PuntoDia, 'fecha'>): Kpi => ({
      valor: suma(actual, k),
      variacion: this.variacion(suma(actual, k), suma(previo, k)),
      serie: this.agrupar(actual.map((p) => p[k]), 14),
    });

    const activos = this.eventos().filter((e) => (e.fechaFin || e.fechaInicio || '').slice(0, 10) >= this.hoy);
    return {
      entradas: kpi('entradas'),
      ingresos: kpi('ingresos'),
      compras: kpi('compras'),
      eventosActivos: activos.length,
      eventosTotales: this.eventos().length,
    };
  });

  // ── Gráfico 1: ventas por fecha (línea) ──

  lineaY = computed(() => this.escalaBonita(Math.max(...this.serie().map((p) => p.entradas), 0)));

  lineaPuntos = computed(() => {
    const s = this.serie();
    const max = this.lineaY().max;
    const anchoUtil = ANCHO - M_IZQ - M_DER;
    const altoUtil = ALTO - M_SUP - M_INF;
    return s.map((p, i) => ({
      x: M_IZQ + (s.length === 1 ? anchoUtil / 2 : (i / (s.length - 1)) * anchoUtil),
      y: M_SUP + altoUtil - (max ? (p.entradas / max) * altoUtil : 0),
      p,
    }));
  });

  lineaRuta = computed(() => this.curva(this.lineaPuntos()));

  lineaArea = computed(() => {
    const pts = this.lineaPuntos();
    if (!pts.length) return '';
    const base = ALTO - M_INF;
    return `${this.curva(pts)} L${pts[pts.length - 1].x},${base} L${pts[0].x},${base} Z`;
  });

  lineaEtiquetasX = computed(() => {
    const pts = this.lineaPuntos();
    const cantidad = 7;
    if (pts.length <= cantidad) return pts.map((p) => ({ x: p.x, texto: this.fechaCorta(p.p.fecha) }));
    return Array.from({ length: cantidad }, (_, i) => {
      const idx = Math.round((i / (cantidad - 1)) * (pts.length - 1));
      return { x: pts[idx].x, texto: this.fechaCorta(pts[idx].p.fecha) };
    });
  });

  lineaEtiquetasY = computed(() => {
    const { max, paso } = this.lineaY();
    const altoUtil = ALTO - M_SUP - M_INF;
    const marcas = [];
    for (let v = 0; v <= max; v += paso) {
      marcas.push({ y: M_SUP + altoUtil - (max ? (v / max) * altoUtil : 0), texto: v.toLocaleString('es-PE') });
    }
    return marcas;
  });

  puntoSeleccionado = computed(() => {
    const i = this.puntoActivo();
    return i === null ? null : this.lineaPuntos()[i] ?? null;
  });

  explicacionLinea = computed(() => {
    const s = this.serie();
    const total = s.reduce((a, p) => a + p.entradas, 0);
    if (!total) return `No se registraron ventas de entradas en los últimos ${this.periodo()} días.`;
    const mejor = s.reduce((a, p) => (p.entradas > a.entradas ? p : a), s[0]);
    const promedio = total / s.length;
    return `En los últimos ${this.periodo()} días se vendieron ${total} entradas (≈ ${promedio.toFixed(1)} por día). El día con más ventas fue el ${this.fechaLarga(mejor.fecha)} con ${mejor.entradas} entrada${mejor.entradas === 1 ? '' : 's'}.`;
  });

  // ── Gráfico 2: distribución por zona (dona) ──

  distribucion = computed(() => {
    const desde = this.serie()[0]?.fecha ?? '';
    const mapa = new Map<string, number>();
    for (const d of this.detallesPagados()) {
      if (this.diaDe(d.compra.fechaCompra) < desde) continue;
      const nombre = d.tipoEntrada?.zona?.nombre?.trim() || d.tipoEntrada?.nombre || 'Sin zona';
      mapa.set(nombre, (mapa.get(nombre) ?? 0) + Number(d.cantidad ?? 0));
    }
    let lista = Array.from(mapa.entries())
      .map(([nombre, cantidad]) => ({ nombre, cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad);
    if (lista.length > 5) {
      const otros = lista.slice(4).reduce((a, x) => a + x.cantidad, 0);
      lista = [...lista.slice(0, 4), { nombre: 'Otras zonas', cantidad: otros }];
    }
    const total = lista.reduce((a, x) => a + x.cantidad, 0);
    const circ = 2 * Math.PI * 70;
    let acumulado = 0;
    const segmentos = lista.map((x, i) => {
      const fraccion = total ? x.cantidad / total : 0;
      const seg = {
        ...x,
        color: COLORES[i % COLORES.length],
        porcentaje: Math.round(fraccion * 100),
        largo: Math.max(fraccion * circ - (lista.length > 1 ? 3 : 0), 0),
        desfase: -acumulado * circ,
      };
      acumulado += fraccion;
      return seg;
    });
    return { total, segmentos, circunferencia: circ };
  });

  explicacionDona = computed(() => {
    const { total, segmentos } = this.distribucion();
    if (!total) return 'Aún no hay entradas vendidas en este periodo para comparar zonas.';
    const top = segmentos[0];
    return `La zona más vendida es «${top.nombre}» con ${top.cantidad} de ${total} entradas (${top.porcentaje}%). Ayuda a decidir qué zonas ampliar o promocionar.`;
  });

  // ── Gráfico 3: usuarios registrados (barras) ──

  usuariosResumen = computed(() => {
    const usuarios = this.usuarios();
    const esAdmin = (u: Usuario) => ['ADMIN', 'ADMINISTRADOR'].includes((u.rol ?? '').trim().toUpperCase());
    const clientes = usuarios.filter((u) => !esAdmin(u));
    const compradores = new Set(this.comprasPagadas().map((c) => c.usuario?.id).filter((id) => id != null));
    const conCompra = clientes.filter((u) => u.id != null && compradores.has(u.id)).length;
    const total = usuarios.length;
    const barras = [
      { nombre: 'Clientes', valor: clientes.length, color: COLORES[1] },
      { nombre: 'Clientes con compras', valor: conCompra, color: COLORES[0] },
      { nombre: 'Clientes sin compras', valor: clientes.length - conCompra, color: COLORES[2] },
      { nombre: 'Administradores', valor: total - clientes.length, color: COLORES[3] },
    ];
    const max = Math.max(...barras.map((b) => b.valor), 1);
    return {
      total,
      conversion: clientes.length ? Math.round((conCompra / clientes.length) * 100) : 0,
      barras: barras.map((b) => ({ ...b, ancho: (b.valor / max) * 100 })),
    };
  });

  explicacionUsuarios = computed(() => {
    const r = this.usuariosResumen();
    if (!r.total) return 'Todavía no hay usuarios registrados.';
    return `Hay ${r.total} usuarios registrados. El ${r.conversion}% de los clientes ya realizó al menos una compra; el resto son clientes potenciales para campañas.`;
  });

  // ── Eventos recientes ──

  eventosRecientes = computed(() => {
    const ventasPorEvento = new Map<number, number>();
    for (const d of this.detallesPagados()) {
      const id = d.tipoEntrada?.zona?.evento?.id;
      if (id != null) ventasPorEvento.set(id, (ventasPorEvento.get(id) ?? 0) + Number(d.subtotal ?? 0));
    }
    return [...this.eventos()]
      .sort((a, b) => (b.fechaInicio ?? '').localeCompare(a.fechaInicio ?? ''))
      .slice(0, 5)
      .map((e) => ({ evento: e, ventas: ventasPorEvento.get(e.id!) ?? 0, estado: this.estadoEvento(e) }));
  });

  constructor(
    private compraService: CompraService,
    private eventoService: EventoService,
    private usuarioService: UsuarioService
  ) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(null);
    forkJoin({
      compras: this.compraService.listarCompras(),
      detalles: this.compraService.listarDetalles(),
      usuarios: this.usuarioService.listar().pipe(catchError(() => of([] as Usuario[]))),
      eventos: this.eventoService.listar().pipe(catchError(() => of([] as Evento[]))),
    }).subscribe({
      next: (r) => {
        this.compras.set(r.compras ?? []);
        this.detalles.set(r.detalles ?? []);
        this.usuarios.set(r.usuarios ?? []);
        this.eventos.set(r.eventos ?? []);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar las estadísticas. Verifique que el servidor esté disponible.');
        this.cargando.set(false);
      },
    });
  }

  cambiarPeriodo(p: Periodo): void {
    this.periodo.set(p);
    this.puntoActivo.set(null);
  }

  /** Activa el punto más cercano al cursor sobre el gráfico de línea. */
  moverCursor(evento: MouseEvent, svg: Element): void {
    const rect = svg.getBoundingClientRect();
    const x = ((evento.clientX - rect.left) / rect.width) * ANCHO;
    const pts = this.lineaPuntos();
    if (!pts.length) return;
    let mejor = 0;
    pts.forEach((p, i) => {
      if (Math.abs(p.x - x) < Math.abs(pts[mejor].x - x)) mejor = i;
    });
    this.puntoActivo.set(mejor);
  }

  // ── Utilidades ──

  sparkline(serie: number[]): { linea: string; area: string } {
    const w = 120;
    const h = 36;
    if (serie.length < 2) return { linea: '', area: '' };
    const max = Math.max(...serie, 1);
    const pts = serie.map((v, i) => ({ x: (i / (serie.length - 1)) * w, y: h - 3 - (v / max) * (h - 8) }));
    const linea = this.curva(pts);
    return { linea, area: `${linea} L${w},${h} L0,${h} Z` };
  }

  textoVariacion(v: number | null): string {
    if (v === null) return 'nuevo';
    return `${v >= 0 ? '↑' : '↓'} ${v >= 0 ? '+' : ''}${v}%`;
  }

  inicial(nombre: string | undefined): string {
    return (nombre || 'E').trim().charAt(0).toUpperCase();
  }

  fechaLarga(f: string | undefined): string {
    if (!f) return '—';
    const [a, m, d] = f.slice(0, 10).split('-').map(Number);
    return new Date(a, m - 1, d).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  fechaCorta(f: string): string {
    return `${f.slice(8, 10)}/${f.slice(5, 7)}`;
  }

  private estadoEvento(e: Evento): { texto: string; clase: string } {
    const inicio = (e.fechaInicio ?? '').slice(0, 10);
    const fin = (e.fechaFin || e.fechaInicio || '').slice(0, 10);
    if (inicio && inicio > this.hoy) return { texto: 'Próximo', clase: 'proximo' };
    if (fin && fin < this.hoy) return { texto: 'Finalizado', clase: 'finalizado' };
    return { texto: 'Activo', clase: 'activo' };
  }

  private variacion(actual: number, previo: number): number | null {
    if (!previo) return actual ? null : 0;
    return Math.round(((actual - previo) / previo) * 100);
  }

  /** Reduce una serie a como máximo `n` puntos sumando por tramos (para sparklines). */
  private agrupar(serie: number[], n: number): number[] {
    if (serie.length <= n) return serie;
    const tam = Math.ceil(serie.length / n);
    const r: number[] = [];
    for (let i = 0; i < serie.length; i += tam) r.push(serie.slice(i, i + tam).reduce((a, v) => a + v, 0));
    return r;
  }

  private escalaBonita(maximo: number): { max: number; paso: number } {
    if (maximo <= 0) return { max: 4, paso: 1 };
    const crudo = maximo / 4;
    const mag = Math.pow(10, Math.floor(Math.log10(crudo)));
    const norm = crudo / mag;
    const paso = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * mag;
    const pasoFinal = paso < 1 ? 1 : paso;
    return { max: Math.ceil(maximo / pasoFinal) * pasoFinal, paso: pasoFinal };
  }

  /** Curva suave (Catmull-Rom → Bézier) que pasa por todos los puntos. */
  private curva(pts: { x: number; y: number }[]): string {
    if (!pts.length) return '';
    let d = `M${pts[0].x},${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] ?? pts[i];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[i + 2] ?? p2;
      const c1x = p1.x + (p2.x - p0.x) / 6;
      // Se limitan los puntos de control al tramo para que la curva no "rebote" bajo cero.
      const bajo = Math.min(p1.y, p2.y);
      const alto = Math.max(p1.y, p2.y);
      const limitar = (v: number) => Math.min(Math.max(v, bajo), alto);
      const c1y = limitar(p1.y + (p2.y - p0.y) / 6);
      const c2x = p2.x - (p3.x - p1.x) / 6;
      const c2y = limitar(p2.y - (p3.y - p1.y) / 6);
      d += ` C${c1x},${c1y} ${c2x},${c2y} ${p2.x},${p2.y}`;
    }
    return d;
  }

  private diaDe(fecha: string | undefined): string {
    return (fecha ?? '').slice(0, 10);
  }

  private isoLocal(d: Date): string {
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${m}-${dd}`;
  }
}
