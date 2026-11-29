import { Component, computed, input } from '@angular/core';

/**
 * Muestra un código QR (SVG) a partir de un texto.
 * Genera un QR estándar (modo byte, corrección L, versiones 1–5, máscara 0)
 * sin depender de librerías externas. Soporta textos de hasta 106 bytes.
 */
@Component({
  selector: 'app-qr-code',
  template: `
    <svg [attr.viewBox]="'0 0 ' + (tamano() + 8) + ' ' + (tamano() + 8)" shape-rendering="crispEdges"
      role="img" [attr.aria-label]="'Código QR ' + valor()">
      <rect [attr.width]="tamano() + 8" [attr.height]="tamano() + 8" fill="#ffffff" />
      <path [attr.d]="ruta()" fill="#0b0b11" />
    </svg>
  `,
  styles: [':host { display: block; line-height: 0; } svg { width: 100%; height: auto; border-radius: 8px; }'],
})
export class QrCode {
  valor = input.required<string>();

  private matriz = computed(() => generarQr(this.valor()));
  tamano = computed(() => this.matriz().length);

  ruta = computed(() => {
    const m = this.matriz();
    let d = '';
    for (let y = 0; y < m.length; y++) {
      for (let x = 0; x < m.length; x++) {
        if (m[y][x]) d += `M${x + 4} ${y + 4}h1v1h-1z`;
      }
    }
    return d;
  });
}

// ── Generador QR ──

const CAPACIDAD_DATOS = [0, 19, 34, 55, 80, 108]; // codewords de datos (nivel L)
const CODEWORDS_ECC = [0, 7, 10, 15, 20, 26];

function generarQr(texto: string): boolean[][] {
  const bytes = Array.from(new TextEncoder().encode(texto));

  let version = 1;
  while (version <= 5 && bytes.length + 2 > CAPACIDAD_DATOS[version]) version++;
  if (version > 5) bytes.length = CAPACIDAD_DATOS[5] - 2; // recorta textos muy largos

  const datos = codificarDatos(bytes, CAPACIDAD_DATOS[version]);
  const ecc = reedSolomon(datos, CODEWORDS_ECC[version]);
  const codewords = [...datos, ...ecc];

  const n = 17 + version * 4;
  const modulos: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));
  const esFuncion: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));
  const fijar = (x: number, y: number, oscuro: boolean) => {
    modulos[y][x] = oscuro;
    esFuncion[y][x] = true;
  };

  // Patrones de temporización
  for (let i = 0; i < n; i++) {
    fijar(6, i, i % 2 === 0);
    fijar(i, 6, i % 2 === 0);
  }

  // Patrones localizadores (con separador)
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx;
        const y = cy + dy;
        if (x < 0 || y < 0 || x >= n || y >= n) continue;
        const dist = Math.max(Math.abs(dx), Math.abs(dy));
        fijar(x, y, dist !== 2 && dist !== 4);
      }
    }
  }

  // Patrón de alineación (versiones 2 a 5 tienen solo uno)
  if (version >= 2) {
    const c = n - 7;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        fijar(c + dx, c + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
    }
  }

  // Información de formato (nivel L = 01, máscara 0)
  const formato = bitsFormato(1, 0);
  const bit = (i: number) => ((formato >>> i) & 1) !== 0;
  for (let i = 0; i <= 5; i++) fijar(8, i, bit(i));
  fijar(8, 7, bit(6));
  fijar(8, 8, bit(7));
  fijar(7, 8, bit(8));
  for (let i = 9; i < 15; i++) fijar(14 - i, 8, bit(i));
  for (let i = 0; i < 8; i++) fijar(n - 1 - i, 8, bit(i));
  for (let i = 8; i < 15; i++) fijar(8, n - 15 + i, bit(i));
  fijar(8, n - 8, true); // módulo oscuro

  // Colocación de datos en zigzag
  let i = 0;
  for (let derecha = n - 1; derecha >= 1; derecha -= 2) {
    if (derecha === 6) derecha = 5;
    for (let v = 0; v < n; v++) {
      for (let j = 0; j < 2; j++) {
        const x = derecha - j;
        const subiendo = ((derecha + 1) & 2) === 0;
        const y = subiendo ? n - 1 - v : v;
        if (!esFuncion[y][x] && i < codewords.length * 8) {
          modulos[y][x] = ((codewords[i >>> 3] >>> (7 - (i & 7))) & 1) !== 0;
          i++;
        }
      }
    }
  }

  // Máscara 0: (x + y) % 2 === 0
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!esFuncion[y][x] && (x + y) % 2 === 0) modulos[y][x] = !modulos[y][x];
    }
  }

  return modulos;
}

function codificarDatos(bytes: number[], capacidad: number): number[] {
  const bits: number[] = [];
  const agregar = (valor: number, largo: number) => {
    for (let i = largo - 1; i >= 0; i--) bits.push((valor >>> i) & 1);
  };

  agregar(0b0100, 4); // modo byte
  agregar(bytes.length, 8);
  bytes.forEach((b) => agregar(b, 8));

  const totalBits = capacidad * 8;
  agregar(0, Math.min(4, totalBits - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);

  const resultado: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    resultado.push(bits.slice(i, i + 8).reduce((acc, b) => (acc << 1) | b, 0));
  }
  for (let relleno = 0xec; resultado.length < capacidad; relleno ^= 0xec ^ 0x11) {
    resultado.push(relleno);
  }
  return resultado;
}

function multiplicarGf(x: number, y: number): number {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z;
}

function reedSolomon(datos: number[], grado: number): number[] {
  const divisor: number[] = Array(grado).fill(0);
  divisor[grado - 1] = 1;
  let raiz = 1;
  for (let i = 0; i < grado; i++) {
    for (let j = 0; j < divisor.length; j++) {
      divisor[j] = multiplicarGf(divisor[j], raiz);
      if (j + 1 < divisor.length) divisor[j] ^= divisor[j + 1];
    }
    raiz = multiplicarGf(raiz, 0x02);
  }

  const resto: number[] = Array(grado).fill(0);
  for (const b of datos) {
    const factor = b ^ (resto.shift() as number);
    resto.push(0);
    divisor.forEach((coef, i) => (resto[i] ^= multiplicarGf(coef, factor)));
  }
  return resto;
}

function bitsFormato(nivelEcc: number, mascara: number): number {
  const datos = (nivelEcc << 3) | mascara;
  let resto = datos;
  for (let i = 0; i < 10; i++) resto = (resto << 1) ^ ((resto >>> 9) * 0x537);
  return ((datos << 10) | resto) ^ 0x5412;
}
