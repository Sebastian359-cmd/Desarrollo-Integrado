import { Component, OnInit, computed, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, switchMap } from 'rxjs';
import { Compra, DetalleCompra, Entrada, Pago } from '../../models/compra.model';
import { Evento } from '../../models/evento.model';
import { CompraService } from '../../services/compra.service';
import { QrCode } from '../../shared/qr-code/qr-code';

interface DetalleVista {
  detalle: DetalleCompra;
  entradas: Entrada[];
}

interface CompraVista {
  compra: Compra;
  detalles: DetalleVista[];
  pago: Pago | null;
  evento: Evento | null;
  cantidad: number;
}

interface EntradaSeleccionada {
  entrada: Entrada;
  compra: CompraVista;
  detalle: DetalleVista;
  numero: number;
}

type Filtro = 'todas' | 'proximas' | 'pasadas';

const NOMBRES_METODO: Record<string, string> = {
  TARJETA: 'Tarjeta',
  YAPE: 'Yape / Plin',
  PAGOEFECTIVO: 'PagoEfectivo',
};

@Component({
  selector: 'app-mis-compras',
  imports: [RouterLink, FormsModule, DecimalPipe, QrCode],
  templateUrl: './mis-compras.html',
  styleUrl: './mis-compras.css',
})
export class MisCompras implements OnInit {
  readonly imagenPorDefecto = '/imagenes/portada.jpg';

  usuario = JSON.parse(localStorage.getItem('usuario') || 'null') as { id: number; nombre: string } | null;

  compras = signal<CompraVista[]>([]);
  cargando = signal(true);
  error = signal<string | null>(null);
  filtro = signal<Filtro>('todas');
  busqueda = signal('');
  abiertas = signal<Set<number>>(new Set());
  entradaAmpliada = signal<EntradaSeleccionada | null>(null);

  private readonly hoy = new Date().toISOString().slice(0, 10);

  comprasFiltradas = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    return this.compras().filter((c) => {
      const nombre = (c.evento?.nombreEvento ?? '').toLowerCase();
      const referencia = (c.compra.referencia ?? '').toLowerCase();
      if (texto && !nombre.includes(texto) && !referencia.includes(texto)) return false;
      if (this.filtro() === 'proximas') return this.esProxima(c);
      if (this.filtro() === 'pasadas') return !this.esProxima(c);
      return true;
    });
  });

  resumen = computed(() => {
    const pagadas = this.compras().filter((c) => this.esPagada(c));
    const proximas = pagadas
      .filter((c) => this.esProxima(c))
      .sort((a, b) => (a.evento?.fechaInicio ?? '').localeCompare(b.evento?.fechaInicio ?? ''));
    return {
      compras: pagadas.length,
      entradas: pagadas.reduce((acc, c) => acc + c.detalles.reduce((s, d) => s + d.entradas.length, 0), 0),
      invertido: pagadas.reduce((acc, c) => acc + Number(c.compra.total ?? 0), 0),
      proximo: proximas[0]?.evento ?? null,
    };
  });

  constructor(
    private compraService: CompraService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.usuario?.id || !localStorage.getItem('token')) {
      this.router.navigate(['/login']);
      return;
    }
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.compraService
      .comprasDeUsuario(this.usuario!.id)
      .pipe(
        switchMap((compras) =>
          compras.length === 0 ? of([] as CompraVista[]) : forkJoin(compras.map((c) => this.armarCompra(c)))
        )
      )
      .subscribe({
        next: (vistas) => {
          vistas.sort((a, b) => (b.compra.fechaCompra ?? '').localeCompare(a.compra.fechaCompra ?? ''));
          this.compras.set(vistas);
          // La compra más reciente se muestra abierta.
          if (vistas[0]) this.abiertas.set(new Set([vistas[0].compra.id]));
          this.cargando.set(false);
        },
        error: (err) => {
          this.error.set(
            err?.status === 401
              ? 'Tu sesión expiró. Vuelve a iniciar sesión para ver tus compras.'
              : 'No se pudieron cargar tus compras. Verifica que el servidor esté disponible.'
          );
          this.cargando.set(false);
        },
      });
  }

  private armarCompra(compra: Compra) {
    return forkJoin({
      detalles: this.compraService.detallesDeCompra(compra.id).pipe(catchError(() => of([] as DetalleCompra[]))),
      pagos: this.compraService.pagosDeCompra(compra.id).pipe(catchError(() => of([] as Pago[]))),
    }).pipe(
      switchMap(({ detalles, pagos }) => {
        const entradas$ =
          detalles.length === 0
            ? of([] as Entrada[][])
            : forkJoin(
                detalles.map((d) =>
                  this.compraService.entradasDeDetalle(d.id).pipe(catchError(() => of([] as Entrada[])))
                )
              );
        return entradas$.pipe(
          map((listas): CompraVista => {
            const vistas = detalles.map((d, i) => ({ detalle: d, entradas: listas[i] ?? [] }));
            const pago = pagos.find((p) => p.estado?.toUpperCase() === 'APROBADO') ?? pagos[pagos.length - 1] ?? null;
            return {
              compra,
              detalles: vistas,
              pago,
              evento: detalles[0]?.tipoEntrada?.zona?.evento ?? null,
              cantidad: detalles.reduce((acc, d) => acc + Number(d.cantidad ?? 0), 0),
            };
          })
        );
      })
    );
  }

  // ── Interacción ──

  alternar(id: number): void {
    const set = new Set(this.abiertas());
    if (set.has(id)) set.delete(id);
    else set.add(id);
    this.abiertas.set(set);
  }

  estaAbierta(id: number): boolean {
    return this.abiertas().has(id);
  }

  ampliar(entrada: Entrada, compra: CompraVista, detalle: DetalleVista, numero: number): void {
    this.entradaAmpliada.set({ entrada, compra, detalle, numero });
  }

  cerrarAmpliada(): void {
    this.entradaAmpliada.set(null);
  }

  // ── Presentación ──

  esPagada(c: CompraVista): boolean {
    return (c.compra.estado ?? '').toUpperCase() === 'PAGADA';
  }

  esProxima(c: CompraVista): boolean {
    const fin = (c.evento?.fechaFin || c.evento?.fechaInicio || '').slice(0, 10);
    return !fin || fin >= this.hoy;
  }

  estadoCompra(c: CompraVista): { texto: string; clase: string } {
    if (this.esPagada(c)) return { texto: 'Pagada', clase: 'ok' };
    if ((c.compra.estado ?? '').toUpperCase() === 'PENDIENTE') return { texto: 'Pendiente de pago', clase: 'pendiente' };
    return { texto: c.compra.estado || 'Sin estado', clase: 'neutro' };
  }

  /** Estados de la entrada: Disponible, Utilizada o Anulada. */
  estadoEntrada(entrada: Entrada): { texto: string; clase: string } {
    const estado = (entrada.estado ?? '').toUpperCase();
    if (estado === 'UTILIZADA') return { texto: 'Utilizada', clase: 'utilizada' };
    if (estado === 'ANULADA') return { texto: 'Anulada', clase: 'anulada' };
    return { texto: 'Disponible', clase: 'disponible' };
  }

  nombreMetodo(metodo: string | undefined): string {
    return metodo ? NOMBRES_METODO[metodo.toUpperCase()] ?? metodo : '—';
  }

  imagenDe(evento: Evento | null): string {
    return evento?.imagen || this.imagenPorDefecto;
  }

  codigoCorto(codigo: string): string {
    return codigo ? codigo.slice(0, 8).toUpperCase() : '—';
  }

  fecha(valor: string | undefined | null, conHora = false): string {
    if (!valor) return '—';
    const soloFecha = valor.length <= 10;
    const [a, m, d] = valor.slice(0, 10).split('-').map(Number);
    const base = soloFecha ? new Date(Date.UTC(a, m - 1, d)) : new Date(valor);
    if (Number.isNaN(base.getTime())) return valor;
    return base.toLocaleDateString('es-PE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      ...(conHora && !soloFecha ? { hour: '2-digit', minute: '2-digit' } : {}),
      ...(soloFecha ? { timeZone: 'UTC' } : {}),
    });
  }

  dia(valor: string | undefined): string {
    return valor ? String(Number(valor.slice(8, 10))).padStart(2, '0') : '--';
  }

  mes(valor: string | undefined): string {
    if (!valor) return '';
    const [a, m, d] = valor.slice(0, 10).split('-').map(Number);
    return new Date(Date.UTC(a, m - 1, d))
      .toLocaleDateString('es-PE', { month: 'short', timeZone: 'UTC' })
      .replace('.', '')
      .toUpperCase();
  }
}
