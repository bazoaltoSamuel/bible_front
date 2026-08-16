import { createFileRoute, Link } from "@tanstack/react-router";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/ThemeToogle";
import { ControlesProyeccion } from "@/components/ControlesProyeccion";
import {
  fetchAnuncios,
  nombreDia,
  rangoHorario,
  type Anuncio,
} from "@/lib/api";
import { useProyeccion } from "@/hook/useProyeccion";

const searchSchema = z.object({
  ids: fallback(z.string(), "").default(""),
});

export const Route = createFileRoute("/proyectar-anuncios")({
  validateSearch: zodValidator(searchSchema),
  component: ProyectarAnuncios,
});

function ProyectarAnuncios() {
  const { ids } = Route.useSearch();

  const [anuncios, setAnuncios] = useState<Anuncio[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const proyeccion = useProyeccion({ total: anuncios.length });
  const { mostrarControles, setAutoPlay, setIndice, reiniciar } = proyeccion;

  useEffect(() => {
    setLoading(true);
    setError(null);
    reiniciar();

    const lista = ids
      .split(",")
      .map((valor) => Number(valor.trim()))
      .filter((numero) => Number.isInteger(numero) && numero > 0);

    fetchAnuncios(lista.length ? lista : undefined)
      .then(setAnuncios)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [ids, reiniciar]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (["ArrowRight", "ArrowDown", "PageDown"].includes(e.key)) {
        e.preventDefault();
        proyeccion.avanzar();
        mostrarControles();
      } else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) {
        e.preventDefault();
        proyeccion.retroceder();
        mostrarControles();
      } else if (e.key === " ") {
        e.preventDefault();
        setAutoPlay((p) => !p);
        mostrarControles();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [proyeccion, mostrarControles, setAutoPlay]);

  const actual = anuncios[proyeccion.indice];
  const mostrarBarraSuperior = !actual || proyeccion.controlesVisibles;

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-background">
      {proyeccion.autoPlay && anuncios.length > 1 && (
        <div className="absolute top-0 left-0 z-30 h-1 w-full bg-muted">
          <div
            className="h-full bg-primary"
            style={{ width: `${proyeccion.progreso * 100}%` }}
          />
        </div>
      )}

      <motion.div
        animate={{ opacity: mostrarBarraSuperior ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className={`absolute inset-x-0 top-0 z-20 flex items-center justify-between border-b border-border/50 bg-background/80 px-6 py-3 backdrop-blur-sm ${
          mostrarBarraSuperior ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <Link
          to="/anuncios"
          className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Cambiar selección
        </Link>
        <span className="font-display text-sm tracking-widest uppercase text-primary">
          Anuncios
        </span>
        <ThemeToggle />
      </motion.div>

      {/* Centrado con `my-auto` en los hijos: si el anuncio es largo, el
          scroll aparece en vez de recortarlo. */}
      <div className="scroll-discreto flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-8 pt-24 pb-4">
        {loading && (
          <div className="my-auto flex flex-col items-center gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-muted-foreground">Cargando anuncios...</p>
          </div>
        )}

        {error && (
          <div className="my-auto flex flex-col items-center gap-4 text-center">
            <p className="text-xl text-destructive">{error}</p>
            <Link
              to="/anuncios"
              className="rounded-full border border-gold-subtle bg-primary/10 px-6 py-3 text-primary transition-all hover:bg-primary/20"
            >
              Volver
            </Link>
          </div>
        )}

        {!loading && !error && anuncios.length === 0 && (
          <p className="my-auto text-muted-foreground">
            No hay anuncios seleccionados.
          </p>
        )}

        {!loading && !error && actual && (
          <AnimatePresence mode="wait">
            <motion.div
              key={actual.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.5 }}
              className="my-auto flex max-w-[90rem] flex-col items-center text-center"
            >
              <p className="mb-6 font-display text-3xl tracking-[0.3em] uppercase text-muted-foreground md:text-4xl">
                {nombreDia(actual.diaSemana)}
              </p>

              <h1 className="mb-8 font-display text-6xl leading-tight font-light text-foreground md:text-8xl md:leading-tight">
                {actual.titulo}
              </h1>

              <p className="text-gold-gradient font-display text-4xl font-semibold md:text-6xl">
                {rangoHorario(actual)}
              </p>

              {actual.detalle && (
                <p className="mt-8 font-body text-2xl text-muted-foreground md:text-3xl">
                  {actual.detalle}
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {anuncios.length > 1 && (
        <ControlesProyeccion
          visible={proyeccion.controlesVisibles}
          autoPlay={proyeccion.autoPlay}
          onToggleAutoPlay={() => {
            setAutoPlay(!proyeccion.autoPlay);
            mostrarControles();
          }}
          intervalo={proyeccion.intervalo}
          onCambiarIntervalo={proyeccion.setIntervalo}
          indice={proyeccion.indice}
          total={anuncios.length}
          onAnterior={() => {
            proyeccion.retroceder();
            mostrarControles();
          }}
          onSiguiente={() => {
            proyeccion.avanzar();
            mostrarControles();
          }}
          onIrA={(i) => {
            setIndice(i);
            mostrarControles();
          }}
          etiquetaPosicion={`${proyeccion.indice + 1} de ${anuncios.length}`}
        />
      )}
    </div>
  );
}
