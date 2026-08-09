import { useCallback, useEffect, useRef, useState } from "react";

/** Intervalos de reproducción automática, en segundos. */
export const INTERVALOS = [5, 15, 25, 45, 60] as const;

export const etiquetaIntervalo = (seg: number) =>
  seg >= 60 ? `${seg / 60}m` : `${seg}s`;

interface OpcionesProyeccion {
  /** Cantidad de elementos en la secuencia. */
  total: number;
  /** Si es true, al llegar al final vuelve al inicio. */
  cicla?: boolean;
}

/**
 * Lógica compartida por las pantallas de proyección (versículos y mensajes):
 * navegación, reproducción automática, barra de progreso y auto-ocultado de
 * los controles para que la pared quede limpia.
 */
export function useProyeccion({ total, cicla = true }: OpcionesProyeccion) {
  const [indice, setIndice] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [intervalo, setIntervalo] = useState<number>(15);
  const [controlesVisibles, setControlesVisibles] = useState(true);
  const [progreso, setProgreso] = useState(0);

  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  const temporizadorControles = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const avanzar = useCallback(() => {
    setIndice((i) => (cicla ? (i + 1) % total : Math.min(i + 1, total - 1)));
  }, [total, cicla]);

  const retroceder = useCallback(() => {
    setIndice((i) => (cicla ? (i - 1 + total) % total : Math.max(i - 1, 0)));
  }, [total, cicla]);

  const mostrarControles = useCallback(() => {
    setControlesVisibles(true);
    if (temporizadorControles.current) {
      clearTimeout(temporizadorControles.current);
    }
    // Solo se esconden solos durante la reproducción automática: si el
    // operador está navegando a mano, los necesita a la vista.
    if (autoPlay) {
      temporizadorControles.current = setTimeout(
        () => setControlesVisibles(false),
        3000,
      );
    }
  }, [autoPlay]);

  useEffect(() => {
    const handler = () => mostrarControles();
    window.addEventListener("mousemove", handler);
    window.addEventListener("touchstart", handler);
    return () => {
      window.removeEventListener("mousemove", handler);
      window.removeEventListener("touchstart", handler);
    };
  }, [mostrarControles]);

  // Avance automático
  useEffect(() => {
    if (!autoPlay || total <= 1) return;
    temporizador.current = setTimeout(avanzar, intervalo * 1000);
    return () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    };
  }, [autoPlay, indice, intervalo, total, avanzar]);

  // Barra de progreso del intervalo actual
  useEffect(() => {
    if (!autoPlay) {
      setProgreso(0);
      return;
    }
    setProgreso(0);
    const inicio = Date.now();
    const duracion = intervalo * 1000;
    let raf = 0;
    const frame = () => {
      const transcurrido = Date.now() - inicio;
      setProgreso(Math.min(transcurrido / duracion, 1));
      if (transcurrido < duracion) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [autoPlay, indice, intervalo]);

  // Si la secuencia se acorta (nueva búsqueda), no dejar el índice fuera de rango
  useEffect(() => {
    setIndice((i) => (i >= total ? 0 : i));
  }, [total]);

  return {
    indice,
    setIndice,
    avanzar,
    retroceder,
    autoPlay,
    setAutoPlay,
    intervalo,
    setIntervalo,
    controlesVisibles,
    mostrarControles,
    progreso,
    reiniciar: useCallback(() => {
      setIndice(0);
      setProgreso(0);
    }, []),
  };
}
