import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2, MessageSquareQuote, Shuffle } from "lucide-react";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/ThemeToogle";
import { fetchCategorias, type Categoria } from "@/lib/api";

export const Route = createFileRoute("/mensajes")({
  component: MensajesPage,
});

function MensajesPage() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCategorias()
      .then(setCategorias)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const totalMensajes = categorias.reduce((suma, c) => suma + c.total, 0);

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
        className="mx-auto flex w-full max-w-5xl flex-col items-center"
      >
        <MessageSquareQuote className="mb-6 h-12 w-12 text-primary" />
        <h1 className="text-gold-gradient mb-2 font-display text-4xl font-bold md:text-5xl">
          Mensajes
        </h1>
        <p className="mb-10 text-center text-muted-foreground">
          Elige un tema para proyectar durante la alabanza o los momentos de
          transición
        </p>

        {loading && (
          <div className="flex flex-col items-center gap-3 py-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Cargando categorías...</p>
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-lg text-destructive">{error}</p>
            <p className="max-w-md text-sm text-muted-foreground">
              Revisa que el servidor esté corriendo y que hayas cargado
              <code className="mx-1 rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
                01_mensajes.sql
              </code>
              y
              <code className="mx-1 rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
                02_mensajes_seed.sql
              </code>
            </p>
          </div>
        )}

        {!loading && !error && (
          <>
            <Link
              to="/proyectar"
              search={{ categoria: "", aleatorio: true }}
              className="glow-gold mb-10 inline-flex items-center gap-3 rounded-full border border-gold-subtle bg-primary/10 px-7 py-3.5 font-display text-primary transition-all hover:scale-105 hover:bg-primary/20"
            >
              <Shuffle className="h-5 w-5" />
              Todos los temas, al azar
              <span className="text-sm text-primary/60">
                ({totalMensajes})
              </span>
            </Link>

            <div className="grid w-full grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {categorias.map((categoria, i) => (
                <motion.div
                  key={categoria.slug}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                >
                  <Link
                    to="/proyectar"
                    search={{ categoria: categoria.slug, aleatorio: true }}
                    className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/50"
                  >
                    <span className="font-display text-xl font-semibold text-foreground">
                      {categoria.nombre}
                    </span>
                    {categoria.descripcion && (
                      <span className="mt-1 flex-1 text-xs leading-relaxed text-muted-foreground">
                        {categoria.descripcion}
                      </span>
                    )}
                    <span className="mt-4 text-xs text-primary">
                      {categoria.total}{" "}
                      {categoria.total === 1 ? "mensaje" : "mensajes"}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
