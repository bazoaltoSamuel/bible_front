import { motion } from "framer-motion";
import { ArrowLeft, Pause, Play, Timer } from "lucide-react";
import { INTERVALOS, etiquetaIntervalo } from "@/hook/useProyeccion";

interface Props {
  visible: boolean;
  autoPlay: boolean;
  onToggleAutoPlay: () => void;
  intervalo: number;
  onCambiarIntervalo: (segundos: number) => void;
  indice: number;
  total: number;
  onAnterior: () => void;
  onSiguiente: () => void;
  onIrA: (indice: number) => void;
  /** Texto corto que describe la posición. Ej: "Verso 3 de 12" */
  etiquetaPosicion: string;
}

export function ControlesProyeccion({
  visible,
  autoPlay,
  onToggleAutoPlay,
  intervalo,
  onCambiarIntervalo,
  indice,
  total,
  onAnterior,
  onSiguiente,
  onIrA,
  etiquetaPosicion,
}: Props) {
  // Con capítulos largos (Salmos 119 tiene 176 versos) los puntos son
  // inservibles: ahí mostramos una barra de posición.
  const usarPuntos = total <= 25;

  // Va en el flujo normal, no en `absolute`: así reserva su propio espacio y
  // nunca queda encima del versículo. Al ocultarse solo baja la opacidad, de
  // modo que el texto no salta de posición.
  //
  // Todo en una sola fila y en tamaño chico: cada pixel que ocupa aquí es un
  // pixel que le falta al versículo. Solo se parte en dos filas si la pantalla
  // es muy angosta.
  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.3 }}
      className={`flex w-full shrink-0 flex-wrap items-center justify-center gap-x-3 gap-y-2 px-4 pt-1.5 pb-3 ${
        visible ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      <div className="flex items-center gap-1.5">
        <button
          onClick={onToggleAutoPlay}
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1 font-display text-xs transition-all ${
            autoPlay
              ? "border-primary bg-primary/20 text-primary"
              : "border-border bg-secondary text-muted-foreground hover:border-primary/50 hover:text-primary"
          }`}
        >
          {autoPlay ? (
            <Pause className="h-3 w-3" />
          ) : (
            <Play className="h-3 w-3" />
          )}
          {autoPlay ? "Pausar" : "Auto"}
        </button>

        <div className="flex items-center gap-1 rounded-full border border-border bg-secondary px-2 py-1">
          <Timer className="h-3 w-3 text-muted-foreground" />
          {INTERVALOS.map((seg) => (
            <button
              key={seg}
              onClick={() => onCambiarIntervalo(seg)}
              className={`rounded-full px-1.5 py-0.5 text-[11px] transition-all ${
                intervalo === seg
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {etiquetaIntervalo(seg)}
            </button>
          ))}
        </div>
      </div>

      <span className="hidden h-4 w-px bg-border sm:block" aria-hidden="true" />

      <div className="flex items-center gap-2">
        <button
          onClick={onAnterior}
          className="rounded-full border border-border p-1 text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          aria-label="Anterior"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
        </button>

        {usarPuntos ? (
          <div className="flex items-center gap-1.5">
            {Array.from({ length: total }).map((_, i) => (
              <button
                key={i}
                onClick={() => onIrA(i)}
                aria-label={`Ir a ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === indice
                    ? "w-4 bg-primary"
                    : "w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                }`}
              />
            ))}
          </div>
        ) : (
          <div className="h-1 w-32 overflow-hidden rounded-full bg-muted-foreground/20">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${((indice + 1) / total) * 100}%` }}
            />
          </div>
        )}

        <button
          onClick={onSiguiente}
          className="rounded-full border border-border p-1 text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          aria-label="Siguiente"
        >
          <ArrowLeft className="h-3.5 w-3.5 rotate-180" />
        </button>

        <span className="text-[11px] whitespace-nowrap text-muted-foreground">
          {etiquetaPosicion}
        </span>
      </div>
    </motion.div>
  );
}
