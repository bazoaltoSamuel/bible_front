import { createFileRoute, Link } from "@tanstack/react-router";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/ThemeToogle";
import { ControlesProyeccion } from "@/components/ControlesProyeccion";
import { fetchMensajes, type Mensaje } from "@/lib/api";
import { useProyeccion } from "@/hook/useProyeccion";

const searchSchema = z.object({
  categoria: fallback(z.string(), "").default(""),
  aleatorio: fallback(z.boolean(), true).default(true),
});

export const Route = createFileRoute("/proyectar")({
  validateSearch: zodValidator(searchSchema),
  component: ProyectarMensajes,
});

function ProyectarMensajes() {
  const { categoria, aleatorio } = Route.useSearch();

  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const proyeccion = useProyeccion({ total: mensajes.length });
  const { mostrarControles, setAutoPlay, setIndice, reiniciar } = proyeccion;

  useEffect(() => {
    setLoading(true);
    setError(null);
    reiniciar();

    fetchMensajes({
      categoria: categoria || undefined,
      aleatorio,
      limit: 200,
    })
      .then(setMensajes)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [categoria, aleatorio, reiniciar]);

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

  const mensajeActual = mensajes[proyeccion.indice];
  const nombreCategoria =
    mensajeActual?.categoria?.nombre ?? (categoria ? categoria : "Todos");

  const mostrarBarraSuperior = !mensajeActual || proyeccion.controlesVisibles;

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-background">
      {proyeccion.autoPlay && mensajes.length > 1 && (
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
          to="/mensajes"
          className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Cambiar tema
        </Link>
        <span className="font-display text-sm tracking-widest uppercase text-primary">
          {nombreCategoria}
        </span>
        <ThemeToggle />
      </motion.div>

      {/* Centrado con `my-auto` en los hijos: si el mensaje es largo, el
          scroll aparece en vez de recortarlo. */}
      <div className="scroll-discreto flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-8 pt-24 pb-4">
        {loading && (
          <div className="my-auto flex flex-col items-center gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-muted-foreground">Cargando mensajes...</p>
          </div>
        )}

        {error && (
          <div className="my-auto flex flex-col items-center gap-4 text-center">
            <p className="text-xl text-destructive">{error}</p>
            <Link
              to="/mensajes"
              className="rounded-full border border-gold-subtle bg-primary/10 px-6 py-3 text-primary transition-all hover:bg-primary/20"
            >
              Volver
            </Link>
          </div>
        )}

        {!loading && !error && mensajes.length === 0 && (
          <p className="my-auto text-muted-foreground">
            No hay mensajes en esta categoría todavía.
          </p>
        )}

        {!loading && !error && mensajeActual && (
          <AnimatePresence mode="wait">
            <motion.div
              key={mensajeActual.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.5 }}
              className="my-auto flex max-w-[90rem] flex-col items-center text-center"
            >
              <p className="mb-8 font-display text-4xl leading-tight font-light text-foreground md:text-6xl md:leading-tight lg:text-7xl lg:leading-tight">
                {mensajeActual.texto}
              </p>
              <p className="text-gold-gradient font-display text-3xl font-semibold md:text-5xl">
                {mensajeActual.referencia}
              </p>
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {mensajes.length > 1 && (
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
          total={mensajes.length}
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
          etiquetaPosicion={`${proyeccion.indice + 1} de ${mensajes.length}`}
        />
      )}
    </div>
  );
}
