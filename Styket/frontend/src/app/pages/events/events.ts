import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

interface ZonaEntrada {
  nombre: string;
  descripcion: string;
  precio: number;
}

interface Artista {
  hora: string;
  nombre: string;
  genero: string;
}

interface EventoDetalle {
  categoria: string;
  tituloLinea1: string;
  tituloLinea2: string;
  lema: string;
  imagen: string;
  fecha: string;
  horario: string;
  puertas: string;
  lugar: string;
  ciudad: string;
  descripcion: string[];
  beneficios: string[];
  lineup: Artista[];
  zonas: ZonaEntrada[];
}

interface EventoRelacionado {
  fecha: string;
  categoria: string;
  titulo: string;
  lugar: string;
  imagen: string;
}

@Component({
  imports: [RouterLink],
  selector: 'app-events',
  styleUrl: './events.css',
  templateUrl: './events.html',
})
export class Events {
  readonly maxEntradas = 10;

  evento: EventoDetalle = {
    categoria: 'Festival de música',
    tituloLinea1: 'STELLAR',
    tituloLinea2: 'FEST 2025',
    lema: 'Una noche. Un escenario. Una experiencia que recordarás para siempre.',
    imagen: '/imagenes/publico3.jpg',
    fecha: 'Sábado, 18 de octubre 2025',
    horario: '6:00 PM – 2:00 AM',
    puertas: 'Puertas abren 5:00 PM',
    lugar: 'Multiespacio Costa 21',
    ciudad: 'San Miguel, Lima',
    descripcion: [
      'STELLAR FEST regresa con una edición más grande, intensa y luminosa. Disfruta de ocho horas de música en vivo junto a artistas nacionales e internacionales, una producción audiovisual inmersiva y una comunidad que vive cada beat.',
      'Prepárate para una noche donde la música electrónica, el indie y los sonidos urbanos se encuentran en un solo escenario frente al mar.',
    ],
    beneficios: ['5 artistas en vivo', 'Experiencia audiovisual 360°', 'Zona gastronómica', 'Espacios de descanso'],
    lineup: [
      { hora: '18:00', nombre: 'Mila Nova', genero: 'Electro pop' },
      { hora: '19:15', nombre: 'The Waves', genero: 'Indie electrónico' },
      { hora: '20:45', nombre: 'NOIR', genero: 'House' },
      { hora: '22:15', nombre: 'LÜNE', genero: 'Live set' },
      { hora: '00:00', nombre: 'Astral', genero: 'Headliner' },
    ],
    zonas: [{ nombre: 'Zona Stellar', descripcion: 'Acceso general', precio: 189 }],
  };

  relacionados: EventoRelacionado[] = [
    { fecha: '24 OCT', categoria: 'Música electrónica', titulo: 'Neón Club Night', lugar: 'Arena 1, Costa Verde', imagen: '/imagenes/publico.jpg' },
    { fecha: '08 NOV', categoria: 'Concierto', titulo: 'Aurora Live', lugar: 'Estadio San Marcos', imagen: '/imagenes/boleto.jpg' },
    { fecha: '16 NOV', categoria: 'Festival', titulo: 'Pulse Festival', lugar: 'Multiespacio Costa 21', imagen: '/imagenes/boletos.jpg' },
  ];

  zonaSeleccionada: ZonaEntrada = this.evento.zonas[0];
  cantidad = 1;
  favorito = false;
  mensaje = '';

  constructor(private router: Router) {}

  get total(): number {
    return this.zonaSeleccionada.precio * this.cantidad;
  }

  seleccionarZona(zona: ZonaEntrada) {
    this.zonaSeleccionada = zona;
  }

  cambiarCantidad(delta: number) {
    const nueva = this.cantidad + delta;
    if (nueva >= 1 && nueva <= this.maxEntradas) {
      this.cantidad = nueva;
    }
  }

  comprar() {
    const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');
    if (!usuario) {
      this.router.navigate(['/login']);
      return;
    }
    this.mensaje = `Pedido registrado: ${this.cantidad} entrada(s) en ${this.zonaSeleccionada.nombre} por S/ ${this.total}.00`;
  }
}