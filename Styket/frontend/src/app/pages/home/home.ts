import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventoService } from '../../services/evento.service';
import { Evento } from '../../models/evento.model';

interface EventoProximo {
  id: number;
  titulo: string;
  categoria: string;
  fecha: string;
  lugar: string;
  colorInicio: string;
  colorFin: string;
  imagen: string;
}

interface CategoriaDestacada {
  nombre: string;
  cantidadEventos: number;
  descripcion: string;
  icono: string;
  colorInicio: string;
  colorFin: string;
  imagen: string;
}

@Component({
  imports: [RouterLink],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home implements OnInit {
  constructor(
    private eventoService: EventoService,
    private cdr: ChangeDetectorRef,
  ) {}

  usuario = JSON.parse(localStorage.getItem('usuario') || 'null');
  mostrarDropdown = false;

  cargando = true;
  errorCarga = false;

  get estaLogueado() {
    return this.usuario !== null;
  }

  cerrarSesion() {
    localStorage.removeItem('usuario');
    window.location.href = '/login';
  }

  estadisticas = [
    { numero: '120+', etiqueta: 'Eventos activos' },
    { numero: '50K+', etiqueta: 'Entradas vendidas' },
    { numero: '98%', etiqueta: 'Satisfacción' },
  ];

  eventos: EventoProximo[] = [];

  categorias: CategoriaDestacada[] = [];

  indiceSlide = 0;

  ngOnInit(): void {
    this.cargarEventos();
  }

  // Obtener eventos desde Spring Boot

  cargarEventos(): void {
    this.cargando = true;
    this.errorCarga = false;

    this.eventoService.listar().subscribe({
      next: (respuesta: Evento[]) => {
        this.categorias = this.generarCategorias(respuesta);

        const hoy = this.obtenerFechaActual();

        const eventosProximos = respuesta
          .filter(
            (evento) => evento.estado === 'PROGRAMADO' && evento.fechaFin && evento.fechaFin >= hoy,
          )
          .sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio));

        this.eventos = eventosProximos.slice(0, 9).map((evento) => {
          const estilo = this.obtenerEstiloCategoria(evento.tipoEvento);

          return {
            id: evento.id!,
            titulo: evento.nombreEvento,
            categoria: evento.tipoEvento,
            fecha: this.formatearFecha(evento.fechaInicio),
            lugar: evento.lugar,
            colorInicio: estilo.colorInicio,
            colorFin: estilo.colorFin,
            imagen: evento.imagen || estilo.imagen,
          };
        });

        this.indiceSlide = 0;
        this.cargando = false;

        this.cdr.markForCheck();
      },

      error: (error) => {
        console.error('Error al cargar los eventos:', error);

        this.eventos = [];
        this.categorias = [];
        this.errorCarga = true;
        this.cargando = false;

        this.cdr.markForCheck();
      },
    });
  }

  private obtenerFechaActual(): string {
    const hoy = new Date();

    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');

    return `${anio}-${mes}-${dia}`;
  }

  // Convertir fecha a formato legible
  private formatearFecha(fecha: string): string {
    const fechaLocal = new Date(`${fecha}T00:00:00`);

    return new Intl.DateTimeFormat('es-PE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(fechaLocal);
  }

  // Agrupar eventos por tipoEvento
  private generarCategorias(eventos: Evento[]): CategoriaDestacada[] {
    const agrupacion = new Map<string, Evento[]>();

    eventos.forEach((evento) => {
      const nombre = evento.tipoEvento?.trim();

      if (!nombre) {
        return;
      }

      const clave = nombre.toLowerCase();

      if (!agrupacion.has(clave)) {
        agrupacion.set(clave, []);
      }

      agrupacion.get(clave)!.push(evento);
    });

    return Array.from(agrupacion.values()).map((grupo) => {
      const nombre = grupo[0].tipoEvento.trim();
      const estilo = this.obtenerEstiloCategoria(nombre);

      return {
        nombre,
        cantidadEventos: grupo.length,
        descripcion: estilo.descripcion,
        icono: estilo.icono,
        colorInicio: estilo.colorInicio,
        colorFin: estilo.colorFin,
        imagen: grupo.find((evento) => evento.imagen)?.imagen || estilo.imagen,
      };
    });
  }

  // Asignar apariencia según el tipo de evento
  private obtenerEstiloCategoria(tipo: string) {
    const categoria = tipo
      ?.toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    switch (categoria) {
      case 'concierto':
      case 'conciertos':
        return {
          icono: '🎵',
          descripcion: 'Disfruta de los mejores conciertos y artistas.',
          colorInicio: '#1a0e2e',
          colorFin: '#7a2e9e',
          imagen: '/imagenes/publico3.jpg',
        };

      case 'teatro':
        return {
          icono: '🎭',
          descripcion: 'Obras clásicas y nuevas propuestas escénicas.',
          colorInicio: '#2a0d14',
          colorFin: '#8a2436',
          imagen: '/imagenes/teatro.jpg',
        };

      case 'deporte':
      case 'deportes':
      case 'deportivo':
        return {
          icono: '⚽',
          descripcion: 'Fútbol y otros eventos deportivos.',
          colorInicio: '#0f2a3a',
          colorFin: '#1f8a9e',
          imagen: '/imagenes/estadio.jpg',
        };

      case 'festival':
      case 'festivales':
        return {
          icono: '🎉',
          descripcion: 'Festivales y experiencias inolvidables.',
          colorInicio: '#3a1f5c',
          colorFin: '#8040E0',
          imagen: '/imagenes/publico3.jpg',
        };

      case 'circo':
        return {
          icono: '🎪',
          descripcion: 'Espectáculos y diversión para todos.',
          colorInicio: '#122a4a',
          colorFin: '#4060F0',
          imagen: '/imagenes/boletos.jpg',
        };

      case 'danza':
        return {
          icono: '💃',
          descripcion: 'Espectáculos de danza y expresión artística.',
          colorInicio: '#4a0f35',
          colorFin: '#F030A0',
          imagen: '/imagenes/publico3.jpg',
        };

      case 'cine':
        return {
          icono: '🎬',
          descripcion: 'Proyecciones y experiencias cinematográficas.',
          colorInicio: '#17243a',
          colorFin: '#4267a5',
          imagen: '/imagenes/museo.jpg',
        };

      case 'gastronomica':
      case 'gastronomico':
      case 'gastronomicas':
      case 'gastronomicos':
        return {
          icono: '🍽️',
          descripcion: 'Ferias y experiencias culinarias.',
          colorInicio: '#12281c',
          colorFin: '#3e8a5c',
          imagen: '/imagenes/museo.jpg',
        };

      default:
        return {
          icono: '🎟️',
          descripcion: `Descubre nuestros eventos de ${tipo}.`,
          colorInicio: '#17243a',
          colorFin: '#4267a5',
          imagen: '/imagenes/boleto.jpg',
        };
    }
  }

  // Dividir eventos en grupos de tres para el carrusel
  get slidesEventos(): EventoProximo[][] {
    const tamano = 3;
    const grupos: EventoProximo[][] = [];

    for (let i = 0; i < this.eventos.length; i += tamano) {
      grupos.push(this.eventos.slice(i, i + tamano));
    }

    return grupos;
  }

  get eventosVisibles(): EventoProximo[] {
    return this.slidesEventos[this.indiceSlide] ?? [];
  }

  get indicesSlides(): number[] {
    return this.slidesEventos.map((_, i) => i);
  }

  slideAnterior(): void {
    const total = this.slidesEventos.length;

    if (total === 0) return;

    this.indiceSlide = (this.indiceSlide - 1 + total) % total;
  }

  slideSiguiente(): void {
    const total = this.slidesEventos.length;

    if (total === 0) return;

    this.indiceSlide = (this.indiceSlide + 1) % total;
  }

  irASlide(indice: number): void {
    if (indice >= 0 && indice < this.slidesEventos.length) {
      this.indiceSlide = indice;
    }
  }
  get categoriasVisibles(): CategoriaDestacada[] {
    return this.categorias.slice(0, 4);
  }
}
