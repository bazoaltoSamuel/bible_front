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
  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.3 }}
      className={`flex w-full shrink-0 flex-col items-center gap-4 pt-4 pb-8 ${
        visible ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleAutoPlay}
          className={`flex items-center gap-2 rounded-full border px-5 py-2.5 font-display text-sm transition-all ${
            autoPlay
              ? "glow-gold border-primary bg-primary/20 text-primary"
              : "border-border bg-secondary text-muted-foreground hover:border-primary/50 hover:text-primary"
          }`}
        >
          {autoPlay ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          {autoPlay ? "Pausar" : "Auto"}
        </button>

        <div className="flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-2">
          <Timer className="h-3.5 w-3.5 text-muted-foreground" />
          {INTERVALOS.map((seg) => (
            <button
              key={seg}
              onClick={() => onCambiarIntervalo(seg)}
              className={`rounded-full px-2.5 py-1 text-xs transition-all ${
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

      <div className="flex items-center gap-4">
        <button
          onClick={onAnterior}
          className="rounded-full border border-border p-2 text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          aria-label="Anterior"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        {usarPuntos ? (
          <div className="flex items-center gap-2">
            {Array.from({ length: total }).map((_, i) => (
              <button
                key={i}
                onClick={() => onIrA(i)}
                aria-label={`Ir a ${i + 1}`}
                className={`h-2 rounded-full transition-all ${
                  i === indice
                    ? "w-6 bg-primary"
                    : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                }`}
              />
            ))}
          </div>
        ) : (
          <div className="h-1.5 w-48 overflow-hidden rounded-full bg-muted-foreground/20">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${((indice + 1) / total) * 100}%` }}
            />
          </div>
        )}

        <button
          onClick={onSiguiente}
          className="rounded-full border border-border p-2 text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          aria-label="Siguiente"
        >
          <ArrowLeft className="h-5 w-5 rotate-180" />
        </button>

        <span className="ml-2 text-xs whitespace-nowrap text-muted-foreground">
          {etiquetaPosicion}
        </span>
      </div>
    </motion.div>
  );
}
