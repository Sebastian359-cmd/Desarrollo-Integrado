import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Evento } from '../../models/evento.model';
import { Usuario } from '../../models/usuario.model';
import { EventoService } from '../../services/evento.service';
import { UsuarioService } from '../../services/usuario.service';
import { ZonaService } from '../../services/zona.service';
import { TipoEntradaService } from '../../services/tipoEntrada.service';
import { Dashboard } from './dashboard/dashboard';
import { QrCode } from '../../shared/qr-code/qr-code';
import {
  AdminVentasService,
  CompraAdmin,
  PagoAdmin,
  EntradaAdmin
} from '../../services/admin-ventas.service';

interface EventoFormulario {
  nombreEvento: string;
  fechaInicio: string;
  fechaFin: string;
  lugar: string;
  tipoEvento: string;
  aforo: number | null;
  imagen: string;
  descripcion: string;
}

interface ErroresFormulario {
  nombreEvento?: string;
  fechaInicio?: string;
  fechaFin?: string;
  lugar?: string;
  tipoEvento?: string;
  aforo?: string;
  imagen?: string;
  general?: string;
}

interface ErroresReprogramar {
  fechaInicio?: string;
  fechaFin?: string;
  general?: string;
}

interface EtapaVenta {
  codigo: 'PREVENTA' | 'REGULAR' | 'ULTIMA_ETAPA';
  nombre: 'Preventa' | 'Regular' | 'Última etapa';
  fechaInicio: string;
  fechaFin: string;
}

interface ZonaFormulario {
  id?: number;
  nombre: string;
  capacidad: number | null;
  precios: (number | null)[];
  tipoIds: (number | undefined)[];
}


const FORMULARIO_VACIO: EventoFormulario = {
  nombreEvento: '',
  fechaInicio: '',
  fechaFin: '',
  lugar: '',
  tipoEvento: '',
  aforo: null,
  imagen: '',
  descripcion: '',
};

const NOMBRES_ETAPAS = [
  { codigo: 'PREVENTA', nombre: 'Preventa' },
  { codigo: 'REGULAR', nombre: 'Regular' },
  { codigo: 'ULTIMA_ETAPA', nombre: 'Última etapa' },
] as const;

@Component({
  imports: [FormsModule, Dashboard, QrCode],
  selector: 'app-admin',
  styleUrl: './admin.css',
  templateUrl: './admin.html',
})
export class Admin implements OnInit {
  readonly tiposEvento = [
    'Concierto',
    'Teatro',
    'Festival',
    'Circo',
    'Danza',
    'Cine',
    'Comedia',
    'Feria',
    'Exposición',
    'Deportivo',
    'Conferencia',
    'Convención',
  ];

  logoUrl = '/Styket_Logo.PNG';
  mostrarLogo = true;
  correoAdmin = 'admin@Styket.com';

  eventos: Evento[] = [];
  cargando = false;
  error: string | null = null;
  busquedaTexto = '';
  filtroTipo = 'todos';
  filtroEstado: 'activos' | 'finalizados' | 'cancelados' | 'todos' = 'activos';

  usuarios: Usuario[] = [];
  cargandoUsuarios = false;
  busquedaUsuario = '';
  filtroRol = 'todos';

  sidebarAbierta = false;
  mensajeExito: string | null = null;
  seccionActiva: 'dashboard' | 'eventos' | 'usuarios' | 'compras' | 'pagos' | 'entradas' =
    'dashboard';
  private temporizadorMensaje: ReturnType<typeof setTimeout> | null = null;

  vista: 'lista' | 'crear' = 'lista';
  pasoActual = 1;
  modoFormulario: 'crear' | 'editar' = 'crear';
  eventoSeleccionado: Evento | null = null;
  formEvento: EventoFormulario = { ...FORMULARIO_VACIO };
  erroresForm: ErroresFormulario = {};
  etapas: EtapaVenta[] = this.etapasVacias();
  zonasForm: ZonaFormulario[] = [this.zonaVacia()];
  zonasEliminadas: ZonaFormulario[] = [];
  errorPaso2: string | null = null;
  errorCreacion: string | null = null;
  cargandoDetalle = false;
  guardando = false;
  imagenRota = false;
  mostrarAlertaCapacidad = false;

  mostrarReprogramar = false;
  formReprogramar = { fechaInicio: '', fechaFin: '' };
  erroresReprogramar: ErroresReprogramar = {};
  reprogramando = false;

  mostrarConfirmarEliminar = false;
  eventoAEliminar: Evento | null = null;
  eliminando = false;
  errorEliminar: string | null = null;

  constructor(
  private eventoService: EventoService,
  private usuarioService: UsuarioService,
  private zonaService: ZonaService,
  private tipoEntradaService: TipoEntradaService,
  private cdr: ChangeDetectorRef,
  private router: Router,
  private adminVentasService: AdminVentasService,
) {}

  ngOnInit(): void {
    this.cargarEventos();
    this.cargarUsuarios();
  }

  private etapasVacias(): EtapaVenta[] {
    return NOMBRES_ETAPAS.map((etapa) => ({
      codigo: etapa.codigo,
      nombre: etapa.nombre,
      fechaInicio: '',
      fechaFin: '',
    }));
  }

  private zonaVacia(): ZonaFormulario {
    return {
      nombre: '',
      capacidad: null,
      precios: [null, null, null],
      tipoIds: [undefined, undefined, undefined],
    };
  }

  // ── EVENTOS ──

  cargarEventos(): void {
    this.cargando = true;
    this.error = null;
    this.eventoService.listar().subscribe({
      next: (eventos) => {
        this.eventos = eventos ?? [];
        this.cargando = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.error =
          'No se pudieron cargar los eventos. Verifique que el servidor esté disponible.';
        this.cargando = false;
        this.cdr.markForCheck();
      },
    });
  }

  get eventosFiltrados(): Evento[] {
    const texto = this.busquedaTexto.trim().toLowerCase();

    return this.eventos.filter((evento) => {
      const coincideTexto = !texto || evento.nombreEvento?.toLowerCase().includes(texto);

      const coincideTipo = this.filtroTipo === 'todos' || evento.tipoEvento === this.filtroTipo;

      const coincideEstado =
        this.filtroEstado === 'todos' ||
        (this.filtroEstado === 'activos' && evento.estado === 'PROGRAMADO') ||
        (this.filtroEstado === 'finalizados' && evento.estado === 'FINALIZADO') ||
        (this.filtroEstado === 'cancelados' && evento.estado === 'CANCELADO');

      return coincideTexto && coincideTipo && coincideEstado;
    });
  }

  get tiposDisponibles(): string[] {
    const tipos = this.eventos.map((e) => e.tipoEvento).filter((t): t is string => !!t);
    return Array.from(new Set(tipos)).sort();
  }

  // ── USUARIOS ──

  cargarUsuarios(): void {
    this.cargandoUsuarios = true;
    this.usuarioService.listar().subscribe({
      next: (usuarios) => {
        this.usuarios = usuarios ?? [];
        this.cargandoUsuarios = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.cargandoUsuarios = false;
        this.cdr.markForCheck();
      },
    });
  }

  get usuariosFiltrados(): Usuario[] {
    const texto = (this.busquedaUsuario ?? '').trim().toLowerCase();
    const rolFiltro = (this.filtroRol ?? 'todos').trim().toLowerCase();

    const normalizarRol = (valor: string): string => {
      const rol = valor.trim().toLowerCase();
      if (['admin', 'administrador'].includes(rol)) return 'admin';
      if (['cliente', 'user'].includes(rol)) return 'cliente';
      return rol;
    };

    return this.usuarios.filter((u) => {
      const nombre = (u.nombre ?? '').trim().toLowerCase();
      const correo = (u.correo ?? '').trim().toLowerCase();
      const rol = normalizarRol(u.rol ?? '');
      const coincideTexto = !texto || nombre.includes(texto) || correo.includes(texto);
      const coincideRol = rolFiltro === 'todos' || rol === normalizarRol(rolFiltro);
      return coincideTexto && coincideRol;
    });
  }

  eliminarUsuario(id: number): void {
    if (!confirm('¿Está seguro de eliminar este usuario?')) return;
    this.usuarioService.eliminar(id).subscribe({
      next: () => {
        this.mostrarMensajeExito('Usuario eliminado correctamente');
        this.cargarUsuarios();
        this.cdr.markForCheck();
      },
      error: () => this.cdr.markForCheck(),
    });
  }

  // ── UTILIDADES ──

  alternarSidebar(): void {
    this.sidebarAbierta = !this.sidebarAbierta;
  }
  cerrarSidebar(): void {
    this.sidebarAbierta = false;
  }
  onLogoError(): void {
    this.mostrarLogo = false;
  }

  ocultarImagenTarjeta(evento: Event): void {
    (evento.target as HTMLImageElement).style.display = 'none';
  }

  porcentajeAforo(evento: Evento): number {
    const maximo = Math.max(...this.eventos.map((e) => e.aforo || 0), 1);
    return Math.max(4, Math.round(((evento.aforo || 0) / maximo) * 100));
  }

  formatearFecha(fecha: string | undefined): string {
    if (!fecha) return '—';
    const partes = fecha.slice(0, 10).split('-').map(Number);
    if (partes.length !== 3 || partes.some((p) => Number.isNaN(p))) return fecha;
    const fechaUtc = new Date(Date.UTC(partes[0], partes[1] - 1, partes[2]));
    return fechaUtc.toLocaleDateString('es-PE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
  }

  private mostrarMensajeExito(mensaje: string): void {
    this.mensajeExito = mensaje;
    if (this.temporizadorMensaje) clearTimeout(this.temporizadorMensaje);
    this.temporizadorMensaje = setTimeout(() => {
      this.mensajeExito = null;
      this.cdr.markForCheck();
    }, 3500);
  }

  private esUrlValida(valor: string): boolean {
    try {
      const url = new URL(valor);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }

  // ── ASISTENTE: ABRIR / CERRAR ──

  private reiniciarAsistente(): void {
    this.erroresForm = {};
    this.etapas = this.etapasVacias();
    this.zonasForm = [this.zonaVacia()];
    this.zonasEliminadas = [];
    this.errorPaso2 = null;
    this.errorCreacion = null;
    this.imagenRota = false;
    this.mostrarAlertaCapacidad = false;
    this.pasoActual = 1;
  }

  abrirCrear(): void {
    this.modoFormulario = 'crear';
    this.eventoSeleccionado = null;
    this.formEvento = { ...FORMULARIO_VACIO };
    this.reiniciarAsistente();
    this.vista = 'crear';
  }

  async abrirEditar(evento: Evento): Promise<void> {
    this.modoFormulario = 'editar';
    this.eventoSeleccionado = evento;
    this.formEvento = {
      nombreEvento: evento.nombreEvento ?? '',
      fechaInicio: evento.fechaInicio?.slice(0, 10) ?? '',
      fechaFin: evento.fechaFin?.slice(0, 10) ?? '',
      lugar: evento.lugar ?? '',
      tipoEvento: evento.tipoEvento ?? '',
      aforo: evento.aforo ?? null,
      imagen: evento.imagen ?? '',
      descripcion: evento.descripcion ?? '',
    };
    this.reiniciarAsistente();
    this.vista = 'crear';
    this.cargandoDetalle = true;
    this.cdr.detectChanges();

    try {
      const zonas = await firstValueFrom(this.zonaService.listarPorEvento(evento.id!));
      const zonasCargadas: ZonaFormulario[] = [];

      for (const zona of zonas ?? []) {
        const tipos = await firstValueFrom(this.tipoEntradaService.listarPorZona(zona.id!));
        const fila: ZonaFormulario = {
          id: zona.id,
          nombre: zona.nombre,
          capacidad: zona.capacidad,
          precios: [null, null, null],
          tipoIds: [undefined, undefined, undefined],
        };

        NOMBRES_ETAPAS.forEach((etapa, i) => {
          const tipo = (tipos ?? []).find((t) => t.etapa === etapa.codigo);

          if (!tipo) return;

          fila.precios[i] = tipo.precio;
          fila.tipoIds[i] = tipo.id;

          if (!this.etapas[i].fechaInicio) {
            this.etapas[i].fechaInicio = tipo.fechaInicio?.slice(0, 10) ?? '';

            this.etapas[i].fechaFin = tipo.fechaFin?.slice(0, 10) ?? '';
          }
        });

        zonasCargadas.push(fila);
      }

      if (zonasCargadas.length > 0) this.zonasForm = zonasCargadas;
    } catch (error) {
      console.error('Error al cargar zonas y entradas:', error);
      this.errorCreacion = 'No se pudieron cargar las zonas y entradas de este evento.';
    }

    this.cargandoDetalle = false;
    this.cdr.detectChanges();
  }

  cancelarCreacion(): void {
    this.vista = 'lista';
    this.pasoActual = 1;
    this.eventoSeleccionado = null;
    this.cargarEventos();
  }

  // ── ASISTENTE: ZONAS Y RESUMEN ──

  get capacidadAsignada(): number {
    return this.zonasForm.reduce((suma, z) => suma + (Number(z.capacidad) || 0), 0);
  }

  get diferenciaAforo(): number {
    return (this.formEvento.aforo ?? 0) - this.capacidadAsignada;
  }

  get capacidadCorrecta(): boolean {
    return (this.formEvento.aforo ?? 0) > 0 && this.diferenciaAforo === 0;
  }

  get capacidadExcedida(): boolean {
    return this.capacidadAsignada > (this.formEvento.aforo ?? 0);
  }

  get mensajeCapacidad(): string {
    const aforo = this.formEvento.aforo ?? 0;
    return `Las zonas suman ${this.capacidadAsignada} y el aforo es ${aforo}. Te pasaste por ${-this.diferenciaAforo}.`;
  }

  cerrarAlertaCapacidad(): void {
    this.mostrarAlertaCapacidad = false;
  }

  irAlAforo(): void {
    this.mostrarAlertaCapacidad = false;
    this.pasoActual = 1;
  }

  agregarZona(): void {
    this.zonasForm.push(this.zonaVacia());
  }

  quitarZona(indice: number): void {
    if (this.zonasForm.length === 1) return;
    const [quitada] = this.zonasForm.splice(indice, 1);
    if (quitada.id) this.zonasEliminadas.push(quitada);
  }

  // ── ASISTENTE: VALIDACIÓN Y PASOS ──

  private validarFormulario(): boolean {
    const errores: ErroresFormulario = {};

    if (!this.formEvento.nombreEvento.trim())
      errores.nombreEvento = 'El nombre del evento es obligatorio';
    if (!this.formEvento.fechaInicio) errores.fechaInicio = 'La fecha de inicio es obligatoria';
    if (!this.formEvento.fechaFin) {
      errores.fechaFin = 'La fecha de fin es obligatoria';
    } else if (
      this.formEvento.fechaInicio &&
      this.formEvento.fechaFin <= this.formEvento.fechaInicio
    ) {
      errores.fechaFin = 'La fecha de fin debe ser posterior a la fecha de inicio';
    }
    if (!this.formEvento.lugar.trim()) errores.lugar = 'El lugar es obligatorio';
    if (!this.formEvento.tipoEvento.trim()) errores.tipoEvento = 'El tipo de evento es obligatorio';
    if (this.formEvento.aforo === null || this.formEvento.aforo === undefined) {
      errores.aforo = 'El aforo es obligatorio';
    } else if (!Number.isInteger(this.formEvento.aforo) || this.formEvento.aforo <= 0) {
      errores.aforo = 'El aforo debe ser un número entero mayor que cero';
    }
    if (this.formEvento.imagen.trim() && !this.esUrlValida(this.formEvento.imagen.trim())) {
      errores.imagen = 'Ingrese una URL de imagen válida (http o https)';
    }

    this.erroresForm = errores;
    return Object.keys(errores).length === 0;
  }

  private validarPaso2(): boolean {
    this.errorPaso2 = null;

    for (const etapa of this.etapas) {
      if (!etapa.fechaInicio || !etapa.fechaFin) {
        this.errorPaso2 = `Completa las fechas de la etapa "${etapa.nombre}".`;
        return false;
      }
      if (etapa.fechaFin < etapa.fechaInicio) {
        this.errorPaso2 = `En "${etapa.nombre}" la fecha final no puede ser anterior a la inicial.`;
        return false;
      }
    }

    for (const zona of this.zonasForm) {
      if (!zona.nombre.trim()) {
        this.errorPaso2 = 'Todas las zonas deben tener nombre.';
        return false;
      }
      if (!zona.capacidad || zona.capacidad <= 0) {
        this.errorPaso2 = `La zona "${zona.nombre}" necesita una capacidad mayor a cero.`;
        return false;
      }
      if (zona.precios.some((p) => p === null || p < 0)) {
        this.errorPaso2 = `Completa los precios de la zona "${zona.nombre}".`;
        return false;
      }
    }

    if (this.capacidadExcedida) {
      this.mostrarAlertaCapacidad = true;
      return false;
    }

    return true;
  }

  siguientePaso(): void {
    if (this.pasoActual === 1 && !this.validarFormulario()) return;
    if (this.pasoActual === 2 && !this.validarPaso2()) return;
    if (this.pasoActual < 3) this.pasoActual++;
  }

  anteriorPaso(): void {
    if (this.pasoActual > 1) this.pasoActual--;
  }

  // ── ASISTENTE: GUARDAR ──

  async guardarEventoCompleto(): Promise<void> {
    if (this.guardando) return;
    if (!this.validarFormulario() || !this.validarPaso2()) return;

    this.guardando = true;
    this.errorCreacion = null;
    const esCreacion = this.modoFormulario === 'crear';

    const payload: Evento = {
      nombreEvento: this.formEvento.nombreEvento.trim(),
      fechaInicio: this.formEvento.fechaInicio,
      fechaFin: this.formEvento.fechaFin,
      lugar: this.formEvento.lugar.trim(),
      tipoEvento: this.formEvento.tipoEvento.trim(),
      aforo: this.formEvento.aforo as number,
      imagen: this.formEvento.imagen.trim() || undefined,
      descripcion: this.formEvento.descripcion.trim() || undefined,
      estado: 'PROGRAMADO',
    };

    try {
      let eventoId: number;
      if (esCreacion) {
        const creado = await firstValueFrom(this.eventoService.crear(payload));
        eventoId = creado.id!;
        // Si algo falla más abajo, el reintento actualiza este evento en vez de crear otro.
        this.modoFormulario = 'editar';
        this.eventoSeleccionado = creado;
      } else {
        eventoId = this.eventoSeleccionado!.id!;
        await firstValueFrom(this.eventoService.actualizar(eventoId, payload));
      }

      while (this.zonasEliminadas.length > 0) {
        const zona = this.zonasEliminadas[0];
        for (const tipoId of zona.tipoIds) {
          if (tipoId) await firstValueFrom(this.tipoEntradaService.eliminar(tipoId));
        }
        zona.tipoIds = [];
        await firstValueFrom(this.zonaService.eliminar(zona.id!));
        this.zonasEliminadas.shift();
      }

      for (const zona of this.zonasForm) {
        const datosZona = {
          nombre: zona.nombre.trim(),
          capacidad: Number(zona.capacidad),
          evento: { id: eventoId },
        };

        const zonaGuardada = zona.id
          ? await firstValueFrom(
              this.zonaService.actualizar(zona.id, { ...datosZona, id: zona.id }),
            )
          : await firstValueFrom(this.zonaService.crear(datosZona));
        zona.id = zonaGuardada.id;

        for (let i = 0; i < this.etapas.length; i++) {
          const etapa = this.etapas[i];
          const datosTipo = {
            nombre: `${zona.nombre.trim()} - ${etapa.nombre}`,
            precio: Number(zona.precios[i]),
            cantidadTotal: Number(zona.capacidad),
            estado: 'ACTIVO',
            etapa: etapa.codigo,
            fechaInicio: etapa.fechaInicio,
            fechaFin: etapa.fechaFin,
            zona: { id: zonaGuardada.id! },
          };

          const tipoId = zona.tipoIds[i];
          const tipoGuardado = tipoId
            ? await firstValueFrom(
                this.tipoEntradaService.actualizar(tipoId, { ...datosTipo, id: tipoId }),
              )
            : await firstValueFrom(this.tipoEntradaService.crear(datosTipo));
          zona.tipoIds[i] = tipoGuardado.id;
        }
      }

      this.guardando = false;
      this.vista = 'lista';
      this.pasoActual = 1;
      this.eventoSeleccionado = null;
      this.mostrarMensajeExito(
        esCreacion ? 'Evento creado con sus zonas y entradas' : 'Evento actualizado correctamente',
      );
      this.cargarEventos();
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error al guardar el evento completo:', error);
      this.guardando = false;

      let mensaje = 'No se pudo completar el guardado. Revisa los datos e intenta de nuevo.';
      if (error instanceof HttpErrorResponse) {
        if (error.status === 0)
          mensaje = 'No hay conexión con el servidor. Revisa que el backend esté corriendo.';
        else if (error.status === 403) mensaje = 'No tienes permisos para realizar esta acción.';
        else if (error.error?.message) {
          mensaje = error.error.message;
        } else if (typeof error.error === 'string' && error.error) {
          mensaje = error.error;
        }
      }
      this.errorCreacion = mensaje;
      this.cdr.detectChanges();
    }
  }

  // ── REPROGRAMAR ──

  abrirReprogramar(evento: Evento): void {
    this.eventoSeleccionado = evento;
    this.formReprogramar = {
      fechaInicio: evento.fechaInicio?.slice(0, 10) ?? '',
      fechaFin: evento.fechaFin?.slice(0, 10) ?? '',
    };
    this.erroresReprogramar = {};
    this.mostrarReprogramar = true;
  }

  cerrarReprogramar(): void {
    this.mostrarReprogramar = false;
    this.eventoSeleccionado = null;
  }

  confirmarReprogramar(): void {
    const errores: ErroresReprogramar = {};

    if (!this.formReprogramar.fechaInicio)
      errores.fechaInicio = 'La fecha de inicio es obligatoria';
    if (!this.formReprogramar.fechaFin) {
      errores.fechaFin = 'La fecha de fin es obligatoria';
    } else if (
      this.formReprogramar.fechaInicio &&
      this.formReprogramar.fechaFin <= this.formReprogramar.fechaInicio
    ) {
      errores.fechaFin = 'La fecha de fin debe ser posterior a la fecha de inicio';
    }

    this.erroresReprogramar = errores;
    if (Object.keys(errores).length > 0) return;

    const evento = this.eventoSeleccionado;
    if (!evento?.id) return;

    this.reprogramando = true;

    const payload: Evento = {
      ...evento,
      fechaInicio: this.formReprogramar.fechaInicio,
      fechaFin: this.formReprogramar.fechaFin,
    };

    this.eventoService.actualizar(evento.id, payload).subscribe({
      next: () => {
        this.reprogramando = false;
        this.mostrarReprogramar = false;
        this.mostrarMensajeExito('Evento reprogramado correctamente');
        this.cargarEventos();
        this.cdr.detectChanges();
      },
      error: () => {
        this.reprogramando = false;
        this.erroresReprogramar = {
          ...this.erroresReprogramar,
          general: 'No se pudo reprogramar el evento. Intente nuevamente.',
        };
        this.cdr.detectChanges();
      },
    });
  }

  // ── ELIMINAR ──

  solicitarEliminar(evento: Evento): void {
    this.eventoAEliminar = evento;
    this.errorEliminar = null;
    this.mostrarConfirmarEliminar = true;
  }

  cancelarEliminar(): void {
    this.mostrarConfirmarEliminar = false;
    this.eventoAEliminar = null;
  }

  confirmarEliminar(): void {
    const evento = this.eventoAEliminar;
    if (!evento?.id || this.eliminando) return;

    this.eliminando = true;
    this.errorEliminar = null;
    this.cdr.detectChanges();

    this.eventoService.eliminar(evento.id).subscribe({
      next: () => {
        this.eliminando = false;
        this.mostrarConfirmarEliminar = false;
        this.eventoAEliminar = null;
        this.mostrarMensajeExito('Evento eliminado correctamente');
        this.cdr.detectChanges();
        this.cargarEventos();
      },
      error: (error) => {
        console.error('Error al eliminar el evento:', error);
        this.eliminando = false;
        this.errorEliminar = 'No se pudo eliminar el evento. Intente nuevamente.';
        this.cdr.detectChanges();
      },
    });
  }

  cerrarSesion(): void {
    localStorage.removeItem('usuario');
    this.router.navigate(['/']);
  }

  // ── GESTIÓN DE VENTAS ──

compras: CompraAdmin[] = [];
pagos: PagoAdmin[] = [];
entradas: EntradaAdmin[] = [];

cargandoCompras = false;
cargandoPagos = false;
cargandoEntradas = false;

busquedaCompra = '';
busquedaPago = '';
busquedaEntrada = '';

filtroEstadoCompra = 'todos';
filtroEstadoPago = 'todos';
filtroEstadoEntrada = 'todos';

// ── COMPRAS ──

cargarCompras(): void {
  this.cargandoCompras = true;

  this.adminVentasService.listarCompras().subscribe({
    next: (compras) => {
      this.compras = compras ?? [];
      this.cargandoCompras = false;
      this.cdr.markForCheck();
    },
    error: (error) => {
      console.error('Error al cargar compras:', error);
      this.cargandoCompras = false;
      this.cdr.markForCheck();
    },
  });
}

// ── PAGOS ──

cargarPagos(): void {
  this.cargandoPagos = true;

  this.adminVentasService.listarPagos().subscribe({
    next: (pagos) => {
      this.pagos = pagos ?? [];
      this.cargandoPagos = false;
      this.cdr.markForCheck();
    },
    error: (error) => {
      console.error('Error al cargar pagos:', error);
      this.cargandoPagos = false;
      this.cdr.markForCheck();
    },
  });
}

// ── ENTRADAS ──

cargarEntradas(): void {
  this.cargandoEntradas = true;

  this.adminVentasService.listarEntradas().subscribe({
    next: (entradas) => {
      this.entradas = entradas ?? [];
      this.cargandoEntradas = false;
      this.cdr.markForCheck();
    },
    error: (error) => {
      console.error('Error al cargar entradas:', error);
      this.cargandoEntradas = false;
      this.cdr.markForCheck();
    },
  });
}
get comprasFiltradas(): CompraAdmin[] {
  const texto = this.busquedaCompra.trim().toLowerCase();

  return this.compras.filter((compra) => {
    const coincideTexto =
      !texto ||
      compra.comprador?.toLowerCase().includes(texto) ||
      compra.correo?.toLowerCase().includes(texto) ||
      compra.referencia?.toLowerCase().includes(texto);

    const coincideEstado =
      this.filtroEstadoCompra === 'todos' ||
      compra.estado?.toUpperCase() === this.filtroEstadoCompra.toUpperCase();

    return coincideTexto && coincideEstado;
  });
}

get pagosFiltrados(): PagoAdmin[] {
  const texto = this.busquedaPago.trim().toLowerCase();

  return this.pagos.filter((pago) => {
    const coincideTexto =
      !texto ||
      pago.comprador?.toLowerCase().includes(texto) ||
      pago.referenciaPago?.toLowerCase().includes(texto) ||
      pago.metodoPago?.toLowerCase().includes(texto);

    const coincideEstado =
      this.filtroEstadoPago === 'todos' ||
      pago.estado?.toUpperCase() === this.filtroEstadoPago.toUpperCase();

    return coincideTexto && coincideEstado;
  });
}

get entradasFiltradas(): EntradaAdmin[] {
  const texto = this.busquedaEntrada.trim().toLowerCase();

  return this.entradas.filter((entrada) => {
    const coincideTexto =
      !texto ||
      entrada.codigoQr?.toLowerCase().includes(texto) ||
      entrada.evento?.toLowerCase().includes(texto) ||
      entrada.comprador?.toLowerCase().includes(texto);

    const coincideEstado =
      this.filtroEstadoEntrada === 'todos' ||
      entrada.estado?.toUpperCase() === this.filtroEstadoEntrada.toUpperCase();

    return coincideTexto && coincideEstado;
  });
}
}
