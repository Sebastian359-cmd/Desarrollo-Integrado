import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Evento } from '../../models/evento.model';
import { EventoService } from '../../services/evento.service';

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

@Component({
  imports: [FormsModule],
  selector: 'app-admin',
  styleUrl: './admin.css',
  templateUrl: './admin.html',
})
export class Admin implements OnInit {
  readonly tiposEvento = [
    'Concierto', 'Teatro', 'Festival', 'Circo', 'Danza',
    'Cine', 'Comedia', 'Feria', 'Exposición', 'Deportivo',
    'Conferencia', 'Convención',
  ];

  logoUrl = '/Styket_Logo.PNG';
  mostrarLogo = true;
  correoAdmin = 'admin@Styket.com';

  eventos: Evento[] = [];
  cargando = false;
  error: string | null = null;

  busquedaTexto = '';
  filtroTipo = 'todos';

  sidebarAbierta = false;
  mensajeExito: string | null = null;
  seccionActiva: 'eventos' | 'usuarios' = 'eventos';
  private temporizadorMensaje: ReturnType<typeof setTimeout> | null = null;

  mostrarFormulario = false;
  modoFormulario: 'crear' | 'editar' = 'crear';
  eventoSeleccionado: Evento | null = null;
  formEvento: EventoFormulario = { ...FORMULARIO_VACIO };
  erroresForm: ErroresFormulario = {};
  guardando = false;

  mostrarConfirmarEliminar = false;
  eventoAEliminar: Evento | null = null;
  eliminando = false;
  errorEliminar: string | null = null;

  mostrarReprogramar = false;
  formReprogramar = { fechaInicio: '', fechaFin: '' };
  erroresReprogramar: ErroresReprogramar = {};
  reprogramando = false;

  constructor(
    private eventoService: EventoService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.cargarEventos();
  }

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
        this.error = 'No se pudieron cargar los eventos. Verifique que el servidor esté disponible.';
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
      return coincideTexto && coincideTipo;
    });
  }

  get tiposDisponibles(): string[] {
    const tipos = this.eventos.map((evento) => evento.tipoEvento).filter((tipo): tipo is string => !!tipo);
    return Array.from(new Set(tipos)).sort();
  }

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
    const partes = fecha.slice(0, 10).split('-').map(Number);  // ← corregido
    if (partes.length !== 3 || partes.some((parte) => Number.isNaN(parte))) return fecha;
    const fechaUtc = new Date(Date.UTC(partes[0], partes[1] - 1, partes[2]));
    return fechaUtc.toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  }

  private mostrarMensajeExito(mensaje: string): void {
    this.mensajeExito = mensaje;
    if (this.temporizadorMensaje) clearTimeout(this.temporizadorMensaje);  // ← corregido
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

  abrirCrear(): void {
    this.modoFormulario = 'crear';
    this.eventoSeleccionado = null;
    this.formEvento = { ...FORMULARIO_VACIO };
    this.erroresForm = {};
    this.mostrarFormulario = true;
  }

  abrirEditar(evento: Evento): void {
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
    this.erroresForm = {};
    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {
    this.mostrarFormulario = false;
    this.eventoSeleccionado = null;
  }

  private validarFormulario(): boolean {
    const errores: ErroresFormulario = {};

    if (!this.formEvento.nombreEvento.trim()) {
      errores.nombreEvento = 'El nombre del evento es obligatorio';
    }
    if (!this.formEvento.fechaInicio) {
      errores.fechaInicio = 'La fecha de inicio es obligatoria';
    }
    if (!this.formEvento.fechaFin) {
      errores.fechaFin = 'La fecha de fin es obligatoria';
    } else if (this.formEvento.fechaInicio && this.formEvento.fechaFin <= this.formEvento.fechaInicio) {
      errores.fechaFin = 'La fecha de fin debe ser posterior a la fecha de inicio';
    }
    if (!this.formEvento.lugar.trim()) {
      errores.lugar = 'El lugar es obligatorio';
    }
    if (!this.formEvento.tipoEvento.trim()) {
      errores.tipoEvento = 'El tipo de evento es obligatorio';
    }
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

  guardarEvento(): void {
    if (!this.validarFormulario()) return;

    this.guardando = true;

    const payload: Evento = {
      nombreEvento: this.formEvento.nombreEvento.trim(),
      fechaInicio: this.formEvento.fechaInicio,
      fechaFin: this.formEvento.fechaFin,
      lugar: this.formEvento.lugar.trim(),
      tipoEvento: this.formEvento.tipoEvento.trim(),
      aforo: this.formEvento.aforo as number,
      imagen: this.formEvento.imagen.trim() || undefined,
      descripcion: this.formEvento.descripcion.trim() || undefined,
    };

    const peticion =
      this.modoFormulario === 'crear'
        ? this.eventoService.crear(payload)
        : this.eventoService.actualizar(this.eventoSeleccionado!.id!, payload);

    peticion.subscribe({
      next: () => {
        this.guardando = false;
        this.mostrarFormulario = false;
        this.mostrarMensajeExito(
          this.modoFormulario === 'crear' ? 'Evento creado correctamente' : 'Evento actualizado correctamente'
        );
        this.cargarEventos();
        this.cdr.markForCheck();
      },
      error: () => {
        this.guardando = false;
        this.erroresForm = { ...this.erroresForm, general: 'No se pudo guardar el evento. Intente nuevamente.' };
        this.cdr.markForCheck();
      },
    });
  }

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

    if (!this.formReprogramar.fechaInicio) {
      errores.fechaInicio = 'La fecha de inicio es obligatoria';
    }
    if (!this.formReprogramar.fechaFin) {
      errores.fechaFin = 'La fecha de fin es obligatoria';
    } else if (this.formReprogramar.fechaInicio && this.formReprogramar.fechaFin <= this.formReprogramar.fechaInicio) {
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
        this.cdr.markForCheck();
      },
      error: () => {
        this.reprogramando = false;
        this.erroresReprogramar = {
          ...this.erroresReprogramar,
          general: 'No se pudo reprogramar el evento. Intente nuevamente.',
        };
        this.cdr.markForCheck();
      },
    });
  }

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
    if (!evento?.id) return;

    this.eliminando = true;
    this.errorEliminar = null;

    this.eventoService.eliminar(evento.id).subscribe({
      next: () => {
        this.eliminando = false;
        this.mostrarConfirmarEliminar = false;
        this.eventoAEliminar = null;
        this.mostrarMensajeExito('Evento eliminado correctamente');
        this.cargarEventos();
        this.cdr.markForCheck();
      },
      error: () => {
        this.eliminando = false;
        this.errorEliminar = 'No se pudo eliminar el evento. Intente nuevamente.';
        this.cdr.markForCheck();
      },
    });
  }

  cerrarSesion(): void {
    localStorage.removeItem('usuario');
    this.router.navigate(['/']);
  }
}