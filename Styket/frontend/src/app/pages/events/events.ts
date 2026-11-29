import { Component, OnInit, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, forkJoin, of, switchMap } from 'rxjs';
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
  cantidad = 1;
  favorito = false;
  mensaje = '';

  // Entradas a la venta y checkout
  readonly metodos = METODOS_PAGO;
  usuarioActual = signal<{ id: number; nombre: string; correo?: string } | null>(
    JSON.parse(localStorage.getItem('usuario') || 'null')
  );
  opciones = signal<TipoEntradaCompra[]>([]);
  opcionSeleccionada = signal<TipoEntradaCompra | null>(null);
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
    this.cantidad = 1;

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

  /** Entradas a la venta: una por zona, la de la etapa vigente. */
  private cargarEntradas(eventoId: number): void {
    this.opciones.set([]);
    this.opcionSeleccionada.set(null);
    if (!this.usuarioActual()) {
      this.cargandoEntradas.set(false);
      return;
    }

    this.cargandoEntradas.set(true);
    this.zonaService
      .listarPorEvento(eventoId)
      .pipe(
        switchMap((zonas) =>
          zonas.length === 0
            ? of([] as TipoEntradaCompra[][])
            : forkJoin(zonas.map((z) => this.compraService.tiposPorZona(z.id!).pipe(catchError(() => of([])))))
        )
      )
      .subscribe({
        next: (tiposPorZona) => {
          const opciones = tiposPorZona
            .map((tipos) => this.tipoVigente(tipos))
            .filter((t): t is TipoEntradaCompra => t !== null)
            .sort((a, b) => Number(a.precio) - Number(b.precio));
          this.opciones.set(opciones);
          this.opcionSeleccionada.set(opciones[0] ?? null);
          this.cargandoEntradas.set(false);
        },
        error: () => {
          this.opciones.set([]);
          this.cargandoEntradas.set(false);
        },
      });
  }

  private tipoVigente(tipos: TipoEntradaCompra[]): TipoEntradaCompra | null {
    const hoy = new Date().toISOString().slice(0, 10);
    const activos = tipos.filter((t) => (t.estado ?? 'ACTIVO').toUpperCase() === 'ACTIVO' && t.precio != null);
    const vigente = activos.find(
      (t) => (!t.fechaInicio || t.fechaInicio.slice(0, 10) <= hoy) && (!t.fechaFin || t.fechaFin.slice(0, 10) >= hoy)
    );
    if (vigente) return vigente;
    // Si ninguna etapa está en fecha, se ofrece la próxima en iniciar.
    const proximas = activos
      .filter((t) => !t.fechaFin || t.fechaFin.slice(0, 10) >= hoy)
      .sort((a, b) => (a.fechaInicio ?? '').localeCompare(b.fechaInicio ?? ''));
    return proximas[0] ?? null;
  }

  precioDesde(): number | null {
    const lista = this.opciones();
    return lista.length ? Math.min(...lista.map((o) => Number(o.precio))) : null;
  }

  entero(valor: number | null): string {
    return Math.floor(valor ?? 0).toLocaleString('es-PE');
  }

  decimales(valor: number | null): string {
    return '.' + (valor ?? 0).toFixed(2).split('.')[1];
  }

  seleccionarOpcion(opcion: TipoEntradaCompra): void {
    this.opcionSeleccionada.set(opcion);
  }

  total(): number | null {
    const opcion = this.opcionSeleccionada();
    return opcion ? Number(opcion.precio) * this.cantidad : null;
  }

  cambiarCantidad(delta: number): void {
    const nueva = this.cantidad + delta;
    if (nueva >= 1 && nueva <= this.maxEntradas) {
      this.cantidad = nueva;
    }
  }

  comprar(): void {
    if (!this.usuarioActual()) {
      this.router.navigate(['/login']);
      return;
    }
    if (!this.opcionSeleccionada()) {
      this.mensaje = 'Este evento aún no tiene entradas a la venta.';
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
    const opcion = this.opcionSeleccionada();
    if (!usuario || !opcion || !this.validarPago()) return;

    this.procesando.set(true);
    this.errorCheckout.set(null);
    const metodo = this.metodoPago();
    let compraId: number | null = null;
    let detalleId: number | null = null;

    // 1) compra → 2) detalle → 3) pago → 4) confirmar (emite entradas) → 5) leer entradas
    this.compraService
      .crearCompra(usuario.id)
      .pipe(
        switchMap((compra) => {
          compraId = compra.id;
          return this.compraService.agregarDetalle(compra.id, opcion.id, this.cantidad);
        }),
        switchMap((detalle) => {
          detalleId = detalle.id;
          return this.compraService.registrarPago(compraId!, Number(detalle.subtotal), metodo);
        }),
        switchMap((pago) => this.compraService.confirmarPago(pago.id)),
        switchMap((pago) =>
          this.compraService.entradasDeDetalle(detalleId!).pipe(
            switchMap((entradas) => {
              this.compraFinal.set({
                referencia: pago.compra?.referencia ?? '',
                total: Number(pago.monto),
                metodo,
                evento: e.nombreEvento,
                zona: opcion.zona?.nombre ?? opcion.nombre,
              });
              return of(entradas);
            })
          )
        )
      )
      .subscribe({
        next: (entradas) => {
          this.entradasEmitidas.set(entradas);
          this.procesando.set(false);
          this.pasoCheckout.set('exito');
          this.cargarEntradas(e.id!);
        },
        error: (err) => {
          // Si la compra quedó a medias (sin pago confirmado), se deshace para no dejar registros huérfanos.
          if (compraId != null && this.compraFinal() === null) {
            this.deshacerCompra(compraId, detalleId);
          }
          const detalle = typeof err?.error === 'string' && err.error.length < 200 ? err.error : null;
          this.errorCheckout.set(detalle ?? 'No se pudo completar la compra. Intenta nuevamente.');
          this.procesando.set(false);
        },
      });
  }

  private deshacerCompra(compraId: number, detalleId: number | null): void {
    const borrarCompra = () => this.compraService.eliminarCompra(compraId).subscribe({ error: () => {} });
    if (detalleId == null) {
      borrarCompra();
      return;
    }
    this.compraService.eliminarDetalle(detalleId).subscribe({ next: borrarCompra, error: () => {} });
  }

  irAMisCompras(): void {
    this.pasoCheckout.set(null);
    this.router.navigate(['/mis-compras']);
  }

  nombreMetodo(metodo: MetodoPago): string {
    return METODOS_PAGO.find((m) => m.id === metodo)?.nombre ?? metodo;
  }
}