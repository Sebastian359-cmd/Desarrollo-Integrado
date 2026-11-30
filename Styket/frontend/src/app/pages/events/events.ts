import { Component, OnInit, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, concatMap, forkJoin, from, of, switchMap, toArray } from 'rxjs';
import { Evento } from '../../models/evento.model';
import { Entrada, TipoEntradaCompra } from '../../models/compra.model';
import { EventoService } from '../../services/evento.service';
import { ZonaService } from '../../services/zona.service';
import { CompraService } from '../../services/compra.service';
import { QrCode } from '../../shared/qr-code/qr-code';

type MetodoPago = 'TARJETA' | 'YAPE' | 'PAGOEFECTIVO';

interface DatosPago {
  titular: string;
  numeroTarjeta: string;
  vencimiento: string;
  cvv: string;
  celular: string;
  codigoAprobacion: string;
  dni: string;
  correo: string;
}

type ErroresPago = Partial<Record<keyof DatosPago, string>>;

interface Etapa {
  nombre: string;
  fechaInicio?: string;
  fechaFin?: string;
  vigente: boolean;
}

interface FilaZona {
  id: number;
  nombre: string;
  capacidad?: number;
  celdas: Record<string, TipoEntradaCompra | null>;
}

interface LineaCompra {
  tipo: TipoEntradaCompra;
  cantidad: number;
  subtotal: number;
}

interface ResumenCompra {
  referencia: string;
  total: number;
  metodo: MetodoPago;
  evento: string;
  zona: string;
}

const PAGO_VACIO: DatosPago = {
  titular: '',
  numeroTarjeta: '',
  vencimiento: '',
  cvv: '',
  celular: '',
  codigoAprobacion: '',
  dni: '',
  correo: '',
};

const METODOS_PAGO: { id: MetodoPago; nombre: string; detalle: string }[] = [
  { id: 'TARJETA', nombre: 'Tarjeta', detalle: 'Crédito o débito' },
  { id: 'YAPE', nombre: 'Yape / Plin', detalle: 'Billetera móvil' },
  { id: 'PAGOEFECTIVO', nombre: 'PagoEfectivo', detalle: 'Banca o agentes' },
];

@Component({
  imports: [RouterLink, FormsModule, DecimalPipe, QrCode],
  selector: 'app-events',
  styleUrl: './events.css',
  templateUrl: './events.html',
})
export class Events implements OnInit {
  readonly maxEntradas = 10;
  readonly imagenPorDefecto = '/imagenes/portada.jpg';

  // Datos que vienen de la BD
  evento = signal<Evento | null>(null);
  relacionados = signal<Evento[]>([]);
  cargando = signal(true);
  error = signal<string | null>(null);

  // Estado de la interfaz
  favorito = false;
  mensaje = '';

  // Entradas a la venta y checkout
  readonly metodos = METODOS_PAGO;
  usuarioActual = signal<{ id: number; nombre: string; correo?: string } | null>(
    JSON.parse(localStorage.getItem('usuario') || 'null')
  );
  etapas = signal<Etapa[]>([]);
  filas = signal<FilaZona[]>([]);
  cantidades = signal<Record<number, number>>({});
  cargandoEntradas = signal(false);
  pasoCheckout = signal<'pago' | 'exito' | null>(null);
  metodoPago = signal<MetodoPago>('TARJETA');
  pago: DatosPago = { ...PAGO_VACIO };
  erroresPago = signal<ErroresPago>({});
  errorCheckout = signal<string | null>(null);
  procesando = signal(false);
  entradasEmitidas = signal<Entrada[]>([]);
  compraFinal = signal<ResumenCompra | null>(null);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private eventoService: EventoService,
    private zonaService: ZonaService,
    private compraService: CompraService
  ) {}

  ngOnInit(): void {
    // Se vuelve a ejecutar si cambia ?id= (por ejemplo, al clicar un evento relacionado)
    this.route.queryParamMap.subscribe((params) => {
      const id = Number(params.get('id'));
      if (!id) {
        this.evento.set(null);
        this.error.set('No se indicó qué evento mostrar.');
        this.cargando.set(false);
        return;
      }
      this.cargarEvento(id);
    });
  }

  cargarEvento(id: number): void {
    this.cargando.set(true);
    this.error.set(null);
    this.mensaje = '';

    this.eventoService.obtenerPorId(id).subscribe({
      next: (e) => {
        this.evento.set(e);
        this.cargando.set(false);
        this.cargarRelacionados(e);
        this.cargarEntradas(id);
        window.scrollTo({ top: 0 });
      },
      error: (err) => {
        this.evento.set(null);
        this.error.set(
          err.status === 404
            ? 'El evento no existe.'
            : 'No se pudo cargar el evento. Verifique que el servidor esté disponible.'
        );
        this.cargando.set(false);
      },
    });
  }

  private cargarRelacionados(actual: Evento): void {
    this.eventoService.listar().subscribe({
      next: (lista) => {
        const otros = (lista ?? []).filter((x) => x.id !== actual.id);
        // Primero los de la misma categoría
        otros.sort((a, b) => Number(b.tipoEvento === actual.tipoEvento) - Number(a.tipoEvento === actual.tipoEvento));
        this.relacionados.set(otros.slice(0, 3));
      },
      error: () => this.relacionados.set([]),
    });
  }

  // --- Datos derivados de la BD ---

  tituloPrincipal(e: Evento): string {
    const palabras = (e.nombreEvento ?? '').trim().split(/\s+/);
    return palabras.length > 1 ? palabras.slice(0, -1).join(' ') : '';
  }

  tituloAcento(e: Evento): string {
    const palabras = (e.nombreEvento ?? '').trim().split(/\s+/);
    return palabras[palabras.length - 1] ?? '';
  }

  parrafos(e: Evento): string[] {
    return (e.descripcion ?? '').split(/\n+/).map((p) => p.trim()).filter(Boolean);
  }

  imagenDe(e: Evento): string {
    return e.imagen || this.imagenPorDefecto;
  }

  fechaTexto(e: Evento): string {
    const inicio = this.formatearFecha(e.fechaInicio, true);
    if (!e.fechaFin || e.fechaFin === e.fechaInicio) return inicio;
    return `${inicio} — ${this.formatearFecha(e.fechaFin, true)}`;
  }

  fechaCorta(fecha: string | undefined): string {
    if (!fecha) return '—';
    const [a, m, d] = fecha.slice(0, 10).split('-').map(Number);
    return new Date(Date.UTC(a, m - 1, d))
      .toLocaleDateString('es-PE', { day: '2-digit', month: 'short', timeZone: 'UTC' })
      .replace('.', '')
      .toUpperCase();
  }

  private formatearFecha(fecha: string | undefined, larga = false): string {
    if (!fecha) return '—';
    const [a, m, d] = fecha.slice(0, 10).split('-').map(Number);
    if ([a, m, d].some(Number.isNaN)) return fecha;
    return new Date(Date.UTC(a, m - 1, d)).toLocaleDateString('es-PE', {
      weekday: larga ? 'long' : undefined,
      day: 'numeric',
      month: larga ? 'long' : 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
  }

  // --- Compra simulada (usa los endpoints de compras, pagos y entradas) ---

  /** Matriz zona × etapa: se carga una vez por evento (los precios son públicos). */
  private cargarEntradas(eventoId: number): void {
    this.etapas.set([]);
    this.filas.set([]);
    this.cantidades.set({});
    this.cargandoEntradas.set(true);

    this.zonaService
      .listarPorEvento(eventoId)
      .pipe(
        switchMap((zonas) =>
          zonas.length === 0
            ? of([] as { zona: (typeof zonas)[number]; tipos: TipoEntradaCompra[] }[])
            : forkJoin(
                zonas.map((z) =>
                  this.compraService.tiposPorZona(z.id!).pipe(
                    catchError(() => of([] as TipoEntradaCompra[])),
                    switchMap((tipos) => of({ zona: z, tipos }))
                  )
                )
              )
        )
      )
      .subscribe({
        next: (datos) => {
          this.armarMatriz(datos.map((d) => ({ id: d.zona.id!, nombre: d.zona.nombre, capacidad: d.zona.capacidad, tipos: d.tipos })));
          this.cargandoEntradas.set(false);
        },
        error: () => {
          this.etapas.set([]);
          this.filas.set([]);
          this.cargandoEntradas.set(false);
        },
      });
  }

  private nombreEtapa(t: TipoEntradaCompra): string {
    return (t.etapa || t.nombre || 'General').trim();
  }

  private armarMatriz(zonas: { id: number; nombre: string; capacidad?: number; tipos: TipoEntradaCompra[] }[]): void {
    const hoy = new Date().toISOString().slice(0, 10);
    const activos = (t: TipoEntradaCompra) => (t.estado ?? 'ACTIVO').toUpperCase() === 'ACTIVO' && t.precio != null;

    // Columnas: etapas únicas ordenadas por fecha de inicio
    const mapa = new Map<string, Etapa>();
    for (const z of zonas) {
      for (const t of z.tipos.filter(activos)) {
        const nombre = this.nombreEtapa(t);
        const previa = mapa.get(nombre);
        const ini = t.fechaInicio?.slice(0, 10);
        const fin = t.fechaFin?.slice(0, 10);
        if (!previa) {
          mapa.set(nombre, { nombre, fechaInicio: ini, fechaFin: fin, vigente: false });
        } else {
          if (ini && (!previa.fechaInicio || ini < previa.fechaInicio)) previa.fechaInicio = ini;
          if (fin && (!previa.fechaFin || fin > previa.fechaFin)) previa.fechaFin = fin;
        }
      }
    }
    const etapas = [...mapa.values()].sort((a, b) => (a.fechaInicio ?? '').localeCompare(b.fechaInicio ?? ''));

    // Etapa vigente: la que contiene la fecha de hoy; si ninguna, la próxima en iniciar
    const enFecha = etapas.find((e) => (!e.fechaInicio || e.fechaInicio <= hoy) && (!e.fechaFin || e.fechaFin >= hoy));
    const proxima = etapas.find((e) => !e.fechaFin || e.fechaFin >= hoy);
    const vigente = enFecha ?? proxima;
    if (vigente) vigente.vigente = true;

    const filas: FilaZona[] = zonas.map((z) => {
      const celdas: Record<string, TipoEntradaCompra | null> = {};
      for (const e of etapas) {
        celdas[e.nombre] = z.tipos.filter(activos).find((t) => this.nombreEtapa(t) === e.nombre) ?? null;
      }
      return { id: z.id, nombre: z.nombre, capacidad: z.capacidad, celdas };
    });

    this.etapas.set(etapas);
    this.filas.set(filas);
  }

  /** Tipo de entrada que se puede comprar hoy en una zona (etapa vigente). */
  tipoVigente(fila: FilaZona): TipoEntradaCompra | null {
    const e = this.etapas().find((x) => x.vigente);
    return e ? fila.celdas[e.nombre] : null;
  }

  rangoEtapa(e: Etapa): string {
    if (!e.fechaInicio) return '';
    const ini = this.fechaCorta(e.fechaInicio);
    return e.fechaFin ? `${ini} – ${this.fechaCorta(e.fechaFin)}` : `Desde ${ini}`;
  }

  precioDesde(): number | null {
    const precios = this.filas()
      .map((f) => this.tipoVigente(f))
      .filter((t): t is TipoEntradaCompra => t !== null)
      .map((t) => Number(t.precio));
    return precios.length ? Math.min(...precios) : null;
  }

  entero(valor: number | null): string {
    return Math.floor(valor ?? 0).toLocaleString('es-PE');
  }

  decimales(valor: number | null): string {
    return '.' + (valor ?? 0).toFixed(2).split('.')[1];
  }

  // --- Selección múltiple de entradas ---

  cantidadDe(tipo: TipoEntradaCompra | null): number {
    return tipo ? this.cantidades()[tipo.id] ?? 0 : 0;
  }

  totalEntradas(): number {
    return Object.values(this.cantidades()).reduce((a, b) => a + b, 0);
  }

  cambiarCantidad(tipo: TipoEntradaCompra | null, delta: number): void {
    if (!tipo) return;
    const actual = this.cantidadDe(tipo);
    const nueva = actual + delta;
    if (nueva < 0 || (delta > 0 && this.totalEntradas() >= this.maxEntradas)) return;
    const copia = { ...this.cantidades() };
    if (nueva === 0) delete copia[tipo.id];
    else copia[tipo.id] = nueva;
    this.cantidades.set(copia);
    this.mensaje = '';
  }

  /** Líneas del carrito: una por zona seleccionada (etapa vigente). */
  lineas(): LineaCompra[] {
    const cant = this.cantidades();
    const out: LineaCompra[] = [];
    for (const f of this.filas()) {
      const tipo = this.tipoVigente(f);
      if (tipo && cant[tipo.id]) {
        out.push({ tipo, cantidad: cant[tipo.id], subtotal: Number(tipo.precio) * cant[tipo.id] });
      }
    }
    return out;
  }

  total(): number {
    return this.lineas().reduce((acc, l) => acc + l.subtotal, 0);
  }

  comprar(): void {
    if (!this.usuarioActual()) {
      this.router.navigate(['/login']);
      return;
    }
    if (this.lineas().length === 0) {
      this.mensaje = 'Selecciona al menos una entrada para continuar.';
      return;
    }
    this.mensaje = '';
    this.metodoPago.set('TARJETA');
    this.pago = { ...PAGO_VACIO };
    this.erroresPago.set({});
    this.errorCheckout.set(null);
    this.entradasEmitidas.set([]);
    this.compraFinal.set(null);
    this.pasoCheckout.set('pago');
  }

  cerrarCheckout(): void {
    if (this.procesando()) return;
    this.pasoCheckout.set(null);
  }

  elegirMetodo(metodo: MetodoPago): void {
    this.metodoPago.set(metodo);
    this.erroresPago.set({});
    this.errorCheckout.set(null);
  }

  formatearTarjeta(): void {
    const digitos = this.pago.numeroTarjeta.replace(/\D/g, '').slice(0, 16);
    this.pago.numeroTarjeta = digitos.replace(/(\d{4})(?=\d)/g, '$1 ');
  }

  formatearVencimiento(): void {
    const d = this.pago.vencimiento.replace(/\D/g, '').slice(0, 4);
    this.pago.vencimiento = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  }

  private validarPago(): boolean {
    const p = this.pago;
    const e: ErroresPago = {};
    switch (this.metodoPago()) {
      case 'TARJETA': {
        if (p.titular.trim().length < 3) e.titular = 'Ingresa el nombre como figura en la tarjeta';
        if (p.numeroTarjeta.replace(/\D/g, '').length !== 16) e.numeroTarjeta = 'La tarjeta debe tener 16 dígitos';
        const [mm, aa] = p.vencimiento.split('/').map(Number);
        const ahora = new Date();
        const vence = new Date(2000 + (aa || 0), mm || 0, 0);
        if (!mm || mm < 1 || mm > 12 || !aa || vence < ahora) e.vencimiento = 'Fecha inválida o vencida (MM/AA)';
        if (!/^\d{3,4}$/.test(p.cvv)) e.cvv = 'CVV de 3 o 4 dígitos';
        break;
      }
      case 'YAPE':
        if (!/^9\d{8}$/.test(p.celular)) e.celular = 'Celular de 9 dígitos que empiece con 9';
        if (!/^\d{6}$/.test(p.codigoAprobacion)) e.codigoAprobacion = 'Código de aprobación de 6 dígitos';
        break;
      case 'PAGOEFECTIVO':
        if (!/^\d{8}$/.test(p.dni)) e.dni = 'DNI de 8 dígitos';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.correo)) e.correo = 'Correo electrónico inválido';
        break;
    }
    this.erroresPago.set(e);
    return Object.keys(e).length === 0;
  }

  confirmarPago(e: Evento): void {
    const usuario = this.usuarioActual();
    const lineas = this.lineas();
    if (!usuario || lineas.length === 0 || !this.validarPago()) return;

    this.procesando.set(true);
    this.errorCheckout.set(null);
    const metodo = this.metodoPago();
    let compraId: number | null = null;
    const detalleIds: number[] = [];
    let confirmado = false;

    // 1) compra → 2) un detalle por zona → 3) pago por el total → 4) confirmar (emite entradas) → 5) leer entradas
    this.compraService
      .crearCompra(usuario.id)
      .pipe(
        switchMap((compra) => {
          compraId = compra.id;
          return from(lineas).pipe(
            concatMap((l) =>
              this.compraService.agregarDetalle(compra.id, l.tipo.id, l.cantidad).pipe(
                switchMap((d) => {
                  detalleIds.push(d.id);
                  return of(d);
                })
              )
            ),
            toArray()
          );
        }),
        switchMap((detalles) => {
          const monto = detalles.reduce((acc, d) => acc + Number(d.subtotal), 0);
          return this.compraService.registrarPago(compraId!, monto, metodo);
        }),
        switchMap((pago) => this.compraService.confirmarPago(pago.id)),
        switchMap((pago) => {
          confirmado = true;
          this.compraFinal.set({
            referencia: pago.compra?.referencia ?? '',
            total: Number(pago.monto),
            metodo,
            evento: e.nombreEvento,
            zona: lineas.map((l) => `${l.tipo.zona?.nombre ?? l.tipo.nombre} ×${l.cantidad}`).join(', '),
          });
          return forkJoin(detalleIds.map((id) => this.compraService.entradasDeDetalle(id)));
        })
      )
      .subscribe({
        next: (grupos) => {
          this.entradasEmitidas.set(grupos.flat());
          this.cantidades.set({});
          this.procesando.set(false);
          this.pasoCheckout.set('exito');
        },
        error: (err) => {
          // Si la compra quedó a medias (sin pago confirmado), se deshace para no dejar registros huérfanos.
          if (compraId != null && !confirmado) {
            this.deshacerCompra(compraId, detalleIds);
          }
          const detalle = typeof err?.error === 'string' && err.error.length < 200 ? err.error : null;
          this.errorCheckout.set(detalle ?? 'No se pudo completar la compra. Intenta nuevamente.');
          this.procesando.set(false);
        },
      });
  }

  private deshacerCompra(compraId: number, detalleIds: number[]): void {
    const borrarCompra = () => this.compraService.eliminarCompra(compraId).subscribe({ error: () => {} });
    if (detalleIds.length === 0) {
      borrarCompra();
      return;
    }
    forkJoin(detalleIds.map((id) => this.compraService.eliminarDetalle(id).pipe(catchError(() => of(null))))).subscribe({
      next: borrarCompra,
      error: () => {},
    });
  }

  zonaDeEntrada(entrada: Entrada): string {
    return entrada.detalleCompra?.tipoEntrada?.zona?.nombre ?? 'Entrada';
  }

  irAMisCompras(): void {
    this.pasoCheckout.set(null);
    this.router.navigate(['/mis-compras']);
  }

  nombreMetodo(metodo: MetodoPago): string {
    return METODOS_PAGO.find((m) => m.id === metodo)?.nombre ?? metodo;
  }
}