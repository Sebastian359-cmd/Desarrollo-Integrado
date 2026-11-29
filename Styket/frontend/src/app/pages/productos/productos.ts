import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Evento } from '../../models/evento.model';
import { EventoService } from '../../services/evento.service';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-productos',
  styleUrl: './productos.css',
  templateUrl: './productos.html',
})
export class Productos implements OnInit {
  eventos: Evento[] = [];
  cargando = false;
  error: string | null = null;

  busquedaTexto = '';
  filtroTipo = 'todos';
  orden: 'fecha' | 'nombre' = 'fecha';

  constructor(
    private eventoService: EventoService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.cargarEventos();
  }

  cargarEventos(): void {
    this.cargando = true;
    this.error = null;

    this.eventoService.listar().subscribe({
      next: (eventos) => {
        const hoy = new Date().toLocaleDateString('en-CA', {
          timeZone: 'America/Lima',
        });

        this.eventos = (eventos ?? []).filter(
          (evento) => evento.estado === 'PROGRAMADO' && !!evento.fechaFin && evento.fechaFin >= hoy,
        );

        this.cargando = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.error =
          'No se pudieron cargar los productos. Verifique que el servidor esté disponible.';
        this.cargando = false;
        this.cdr.markForCheck();
      },
    });
  }

  get tiposDisponibles(): string[] {
    const tipos = this.eventos
      .map((evento) => evento.tipoEvento)
      .filter((tipo): tipo is string => !!tipo);
    return Array.from(new Set(tipos)).sort();
  }

  get eventosFiltrados(): Evento[] {
    const texto = this.busquedaTexto.trim().toLowerCase();

    const filtrados = this.eventos.filter((evento) => {
      const coincideTexto = !texto || evento.nombreEvento?.toLowerCase().includes(texto);
      const coincideTipo = this.filtroTipo === 'todos' || evento.tipoEvento === this.filtroTipo;
      return coincideTexto && coincideTipo;
    });

    const ordenados = [...filtrados];
    if (this.orden === 'nombre') {
      ordenados.sort((a, b) => (a.nombreEvento ?? '').localeCompare(b.nombreEvento ?? ''));
    } else {
      ordenados.sort((a, b) => (a.fechaInicio ?? '').localeCompare(b.fechaInicio ?? ''));
    }

    return ordenados;
  }

  limpiarFiltros(): void {
    this.busquedaTexto = '';
    this.filtroTipo = 'todos';
    this.orden = 'fecha';
  }

  ocultarImagenTarjeta(evento: Event): void {
    (evento.target as HTMLImageElement).style.display = 'none';
  }

  formatearFecha(fecha: string | undefined): string {
    if (!fecha) return '—';

    const partes = fecha.slice(0, 10).split('-').map(Number);
    if (partes.length !== 3 || partes.some((parte) => Number.isNaN(parte))) return fecha;

    const fechaUtc = new Date(Date.UTC(partes[0], partes[1] - 1, partes[2]));
    return fechaUtc.toLocaleDateString('es-PE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
  }
}
