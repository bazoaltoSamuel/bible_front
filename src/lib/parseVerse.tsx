import React from "react";

type VerseText = string | null | undefined;

/**
 * El texto de la RV60 viene guardado con marcas tipo RTF:
 *
 *   {\i ...}      poesía / cita en cursiva
 *   {\b ...}      énfasis
 *   {\cf6 ...}    palabras de Jesús (la "letra roja" de la edición impresa)
 *   \par          salto de línea
 *
 * Dos cosas rompían al parser anterior, que trabajaba con una sola expresión
 * regular:
 *
 *   1. Los grupos se anidan. Apocalipsis 1:18 es
 *      `{\cf6 ...siglos, {\b amén.} Y tengo las llaves...}` y la expresión
 *      cerraba en la primera `}`, dejando el `{\b` a la vista.
 *   2. Un código puede pegarse al siguiente o al texto, sin espacio:
 *      `{\cf10\i Psa 47:10}`, `{\cf6¿Por qué me preguntas...}`.
 *
 * Además el corpus trae unos 30 versículos con las llaves mal cerradas. Aquí
 * se toleran en silencio: en una proyección es preferible perder una cursiva
 * antes que mostrarle un `{\cf6` a la congregación.
 */
export const parseVerse = (text: VerseText): React.ReactNode => {
  if (!text) return null;
  return <>{leerGrupo(text, { pos: 0 }, true)}</>;
};

interface Cursor {
  pos: number;
}

interface Estilos {
  cursiva?: boolean;
  negrita?: boolean;
  subrayado?: boolean;
  /** \cf6: palabras de Jesús. */
  jesus?: boolean;
}

interface Control {
  nombre: string;
  parametro: number | null;
}

/**
 * Un código RTF es `\` + letras + un número opcional, y puede terminar con un
 * espacio que hace de separador y no se imprime. La bandera `y` obliga a que
 * la coincidencia empiece justo en la posición del cursor.
 */
const CONTROL = /\\([a-zA-Z]+)(-?\d+)? ?/y;

/**
 * Lee el contenido de un grupo hasta su `}` (o hasta el final del texto si
 * nunca lo cierran) y lo devuelve ya envuelto en sus estilos.
 */
function leerGrupo(
  texto: string,
  cursor: Cursor,
  raiz: boolean,
): React.ReactNode {
  const hijos: React.ReactNode[] = [];
  const estilos: Estilos = {};
  let buffer = "";
  let clave = 0;

  const volcar = () => {
    if (!buffer) return;
    hijos.push(buffer);
    buffer = "";
  };

  while (cursor.pos < texto.length) {
    const caracter = texto[cursor.pos];

    if (caracter === "{") {
      cursor.pos += 1;
      volcar();
      hijos.push(
        <React.Fragment key={clave++}>
          {leerGrupo(texto, cursor, false)}
        </React.Fragment>,
      );
      continue;
    }

    if (caracter === "}") {
      cursor.pos += 1;
      // En la raíz una `}` es basura del volcado original: se descarta.
      if (raiz) continue;
      break;
    }

    if (caracter === "\\") {
      const control = leerControl(texto, cursor);
      if (!control) {
        // Una `\` que no abre ningún código: se imprime tal cual.
        buffer += caracter;
        cursor.pos += 1;
        continue;
      }
      if (control.nombre === "par" || control.nombre === "line") {
        volcar();
        hijos.push(<br key={clave++} />);
      } else {
        aplicarControl(estilos, control);
      }
      continue;
    }

    buffer += caracter;
    cursor.pos += 1;
  }

  volcar();
  return envolver(estilos, hijos);
}

function leerControl(texto: string, cursor: Cursor): Control | null {
  CONTROL.lastIndex = cursor.pos;
  const encontrado = CONTROL.exec(texto);
  if (!encontrado) return null;
  cursor.pos = CONTROL.lastIndex;
  return {
    nombre: encontrado[1],
    parametro: encontrado[2] != null ? Number(encontrado[2]) : null,
  };
}

/**
 * Los códigos afectan al grupo entero. Cualquiera que no conozcamos se ignora
 * en vez de imprimirse: eso es lo que antes ensuciaba la pantalla.
 */
function aplicarControl(estilos: Estilos, control: Control): void {
  switch (control.nombre) {
    case "i":
      estilos.cursiva = true;
      break;
    case "b":
      estilos.negrita = true;
      break;
    case "u":
      estilos.subrayado = true;
      break;
    case "ui":
      estilos.subrayado = true;
      estilos.cursiva = true;
      break;
    case "cf":
      // Solo el 6 significa algo aquí; \cf10 marca referencias cruzadas que no
      // queremos destacar.
      if (control.parametro === 6) estilos.jesus = true;
      break;
    default:
      break;
  }
}

function envolver(estilos: Estilos, hijos: React.ReactNode[]): React.ReactNode {
  let nodo: React.ReactNode = <>{hijos}</>;

  if (estilos.jesus)
    nodo = (
      <em>
        <strong>{nodo}</strong>
      </em>
    );
  if (estilos.cursiva) nodo = <em>{nodo}</em>;
  if (estilos.negrita) nodo = <strong>{nodo}</strong>;
  if (estilos.subrayado) nodo = <u>{nodo}</u>;

  return nodo;
}
