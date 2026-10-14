import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Evento } from '../../models/evento.model';
import { EventoService } from '../../services/evento.service';

@Component({
  imports: [RouterLink],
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

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private eventoService: EventoService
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

  // --- Compra (simulada, no hay API de entradas todavía) ---

  total(e: Evento): number | null {
    return e.precio != null ? e.precio * this.cantidad : null;
  }

  cambiarCantidad(delta: number): void {
    const nueva = this.cantidad + delta;
    if (nueva >= 1 && nueva <= this.maxEntradas) {
      this.cantidad = nueva;
    }
  }

  comprar(e: Evento): void {
    const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');
    if (!usuario) {
      this.router.navigate(['/login']);
      return;
    }
    const total = this.total(e);
    this.mensaje =
      `Pedido registrado: ${this.cantidad} entrada(s) para ${e.nombreEvento}` +
      (total != null ? ` por S/ ${total}.00` : '');
  }
}