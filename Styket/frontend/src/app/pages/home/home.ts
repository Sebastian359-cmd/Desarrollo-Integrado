import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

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
export class Home {
  usuario = JSON.parse(localStorage.getItem('usuario') || 'null');
  mostrarDropdown = false;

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

  eventos: EventoProximo[] = [
    { id: 1, titulo: 'Final Liga 1 - Alianza vs. U', categoria: 'Deportes', fecha: '5 Nov 2026', lugar: 'Estadio Monumental, Lima', colorInicio: '#123a45', colorFin: '#1f6b78', imagen: '/imagenes/estadio.jpg' },
    { id: 2, titulo: 'Tomorrowland Perú 2026', categoria: 'Festival', fecha: '12 Nov 2026', lugar: 'La Chutana, Lima', colorInicio: '#3a1f5c', colorFin: '#8040E0', imagen: '/imagenes/publico3.jpg' },
    { id: 3, titulo: 'Sabor & Cultura Gastronómica', categoria: 'Gastronómica', fecha: '20 Nov 2026', lugar: 'Parque de la Exposición, Lima', colorInicio: '#3d1a2e', colorFin: '#c23b70', imagen: '/imagenes/museo.jpg' },
    { id: 4, titulo: 'Noche de Rock Nacional', categoria: 'Conciertos', fecha: '28 Nov 2026', lugar: 'Estadio San Marcos, Lima', colorInicio: '#4a0f35', colorFin: '#F030A0', imagen: '/imagenes/boleto.jpg' },
    { id: 5, titulo: 'Hamlet, la tragedia', categoria: 'Teatro', fecha: '3 Dic 2026', lugar: 'Teatro Municipal, Lima', colorInicio: '#3a0f14', colorFin: '#8a2436', imagen: '/imagenes/teatro.jpg' },
    { id: 6, titulo: 'Circo de las Estrellas', categoria: 'Circo', fecha: '10 Dic 2026', lugar: 'Explanada Costa Verde', colorInicio: '#122a4a', colorFin: '#4060F0', imagen: '/imagenes/boletos.jpg' },
  ];

  categorias: CategoriaDestacada[] = [
    { nombre: 'Conciertos', cantidadEventos: 24, descripcion: 'Los mejores artistas nacionales e internacionales', icono: '🎵', colorInicio: '#1a0e2e', colorFin: '#7a2e9e', imagen: '/imagenes/publico3.jpg' },
    { nombre: 'Teatro', cantidadEventos: 12, descripcion: 'Obras clásicas y vanguardia escénica', icono: '🎭', colorInicio: '#2a0d14', colorFin: '#8a2436', imagen: '/imagenes/teatro.jpg' },
    { nombre: 'Deportes', cantidadEventos: 18, descripcion: 'Fútbol, atletismo y más disciplinas', icono: '⚽', colorInicio: '#0f2a3a', colorFin: '#1f8a9e', imagen: '/imagenes/estadio.jpg' },
    { nombre: 'Gastronómicos', cantidadEventos: 8, descripcion: 'Ferias, festivales y experiencias culinarias', icono: '🍽️', colorInicio: '#12281c', colorFin: '#3e8a5c', imagen: '/imagenes/museo.jpg' },
  ];

  indiceSlide = 0;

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

  slideAnterior() {
    const total = this.slidesEventos.length;
    this.indiceSlide = (this.indiceSlide - 1 + total) % total;
  }

  slideSiguiente() {
    const total = this.slidesEventos.length;
    this.indiceSlide = (this.indiceSlide + 1) % total;
  }

  irASlide(indice: number) {
    this.indiceSlide = indice;
  }
}