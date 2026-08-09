import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowLeft, CalendarDays, Check, Loader2, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/ThemeToogle";
import {
  fetchAnuncios,
  nombreDia,
  rangoHorario,
  type Anuncio,
} from "@/lib/api";

export const Route = createFileRoute("/anuncios")({
  component: AnunciosPage,
});

function AnunciosPage() {
  const navigate = useNavigate();

  const [anuncios, setAnuncios] = useState<Anuncio[]>([]);
  const [seleccion, setSeleccion] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAnuncios()
      .then((lista) => {
        setAnuncios(lista);
        // Por defecto van todos menos los mensuales: las vigilias no ocurren
        // cada semana, así que el operador los enciende cuando toca.
        setSeleccion(
          new Set(
            lista.filter((a) => a.frecuencia !== "mensual").map((a) => a.id),
          ),
        );
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const alternar = (id: number) => {
    setSeleccion((actual) => {
      const siguiente = new Set(actual);
      if (siguiente.has(id)) siguiente.delete(id);
      else siguiente.add(id);
      return siguiente;
    });
  };

  const proyectar = () => {
    if (!seleccion.size) return;
    const ids = anuncios
      .filter((a) => seleccion.has(a.id))
      .map((a) => a.id)
      .join(",");
    navigate({ to: "/proyectar-anuncios", search: { ids } });
  };

  return (
    <div className="flex min-h-screen flex-col bg-background px-6 py-16">
      <Link
        to="/"
        className="absolute top-6 left-6 flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Inicio
      </Link>
      <ThemeToggle className="absolute top-6 right-6" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mx-auto flex w-full max-w-3xl flex-col items-center"
      >
        <CalendarDays className="mb-6 h-12 w-12 text-primary" />
        <h1 className="text-gold-gradient mb-2 font-display text-4xl font-bold md:text-5xl">
          Anuncios
        </h1>
        <p className="mb-10 text-center text-muted-foreground">
          Elige las actividades que van esta semana y proyéctalas
        </p>

        {loading && (
          <div className="flex flex-col items-center gap-3 py-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Cargando anuncios...</p>
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-lg text-destructive">{error}</p>
            <p className="max-w-md text-sm text-muted-foreground">
              Revisa que hayas cargado
              <code className="mx-1 rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
                03_anuncios.sql
              </code>
            </p>
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="mb-8 flex w-full flex-col gap-3">
              {anuncios.map((anuncio, i) => {
                const activo = seleccion.has(anuncio.id);
                return (
                  <motion.button
                    key={anuncio.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    onClick={() => alternar(anuncio.id)}
                    className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition-all ${
                      activo
                        ? "border-primary/60 bg-primary/10"
                        : "border-border bg-card opacity-50 hover:opacity-80"
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-all ${
                        activo
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-muted-foreground/40"
                      }`}
                    >
                      {activo && <Check className="h-4 w-4" />}
                    </span>

                    <span className="w-24 shrink-0 font-display text-sm tracking-widest uppercase text-primary">
                      {nombreDia(anuncio.diaSemana)}
                    </span>

                    <span className="flex flex-1 flex-col">
                      <span className="font-display text-lg font-semibold text-foreground">
                        {anuncio.titulo}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {rangoHorario(anuncio)}
                        {anuncio.detalle && ` · ${anuncio.detalle}`}
                      </span>
                    </span>

                    {anuncio.frecuencia === "mensual" && (
                      <span className="shrink-0 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground">
                        mensual
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>

            <button
              onClick={proyectar}
              disabled={seleccion.size === 0}
              className="glow-gold inline-flex items-center gap-3 rounded-full border border-gold-subtle bg-primary/10 px-8 py-4 font-display text-lg text-primary transition-all hover:scale-105 hover:bg-primary/20 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
            >
              <Play className="h-5 w-5" />
              Proyectar {seleccion.size}{" "}
              {seleccion.size === 1 ? "anuncio" : "anuncios"}
            </button>
          </>
        )}
      </motion.div>
    </div>
  );
}
