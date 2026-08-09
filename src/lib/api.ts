/**
 * Punto único de configuración del backend.
 * Sobrescribible con VITE_API_URL para apuntar a otro equipo de la red local
 * (útil cuando el proyector corre en una máquina distinta a la del servidor).
 */
export const API_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:4000";

export interface VerseData {
  /** El backend devuelve el nombre del libro en `name` (SELECT book.name). */
  name?: string;
  /** Presente solo si algún día se serializa la entidad Bible completa. */
  book?: string;
  chapter?: number;
  verse?: number;
  text?: string;
  [key: string]: unknown;
}

/** Nombre del libro, sin importar bajo qué clave venga. */
export const nombreLibro = (v: VerseData): string | undefined =>
  v.name ?? v.book;

/**
 * Referencia del pasaje tal como se buscó — "Proverbios 3:5-6", no el verso
 * suelto. El verso concreto ya se indica con el superíndice sobre el texto.
 *
 * Toma el capítulo/versículos de la consulta y el nombre del libro de la
 * respuesta, así "sal 5:1-3" se muestra como "Salmos 5:1-3". Nunca concatena
 * sobre la consulta completa: eso producía "Proverbios 3:5-6 3:5".
 */
export function referenciaPasaje(
  v: VerseData | undefined,
  consultaOriginal: string,
): string {
  const libro = v && nombreLibro(v);
  if (!libro) return consultaOriginal;

  // El último token es siempre la parte "capítulo" o "capítulo:versículos";
  // lo anterior es el nombre del libro, que reemplazamos por el de la BD.
  const partes = consultaOriginal.trim().split(/\s+/);
  const especificacion = partes.length > 1 ? partes[partes.length - 1] : "";

  return especificacion ? `${libro} ${especificacion}` : libro;
}

export interface Categoria {
  id: number;
  slug: string;
  nombre: string;
  descripcion: string | null;
  orden: number;
  total: number;
}

export interface Mensaje {
  id: number;
  texto: string;
  referencia: string;
  activo: boolean;
  categoriaId: number;
  categoria?: Omit<Categoria, "total">;
  textoBiblico?: string | null;
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) {
    throw new Error(`El servidor respondió ${res.status}`);
  }
  return res.json();
}

export function fetchVerses(query: string): Promise<VerseData[]> {
  return getJson<VerseData[] | { verses: VerseData[] }>(
    `/bibles/verses?query=${encodeURIComponent(query)}`,
  ).then((data) => {
    if (Array.isArray(data)) return data;
    if ("verses" in data && Array.isArray(data.verses)) return data.verses;
    return [data as VerseData];
  });
}

export function fetchCategorias(): Promise<Categoria[]> {
  return getJson<Categoria[]>("/mensajes/categorias");
}

export interface Anuncio {
  id: number;
  titulo: string;
  /** 1 = Lunes ... 7 = Domingo */
  diaSemana: number;
  horaInicio: string;
  horaFin: string | null;
  frecuencia: string;
  detalle: string | null;
  activo: boolean;
  orden: number;
}

export const DIAS = [
  "",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
] as const;

export const nombreDia = (diaSemana: number) => DIAS[diaSemana] ?? "";

/** "8:00 pm a 10:00 pm", o solo la hora de inicio si no hay término. */
export const rangoHorario = (a: Anuncio) =>
  a.horaFin ? `${a.horaInicio} a ${a.horaFin}` : a.horaInicio;

export function fetchAnuncios(ids?: number[]): Promise<Anuncio[]> {
  const query = ids?.length ? `?ids=${ids.join(",")}` : "";
  return getJson<Anuncio[]>(`/anuncios${query}`);
}

export function fetchMensajes(opciones: {
  categoria?: string;
  aleatorio?: boolean;
  limit?: number;
  incluirTexto?: boolean;
}): Promise<Mensaje[]> {
  const params = new URLSearchParams();
  if (opciones.categoria) params.set("categoria", opciones.categoria);
  if (opciones.aleatorio) params.set("aleatorio", "true");
  if (opciones.limit) params.set("limit", String(opciones.limit));
  if (opciones.incluirTexto) params.set("incluirTexto", "true");

  return getJson<Mensaje[]>(`/mensajes?${params.toString()}`);
}
