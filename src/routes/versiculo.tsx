import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Search, BookOpen, Loader2 } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { ThemeToggle } from "@/components/ThemeToogle";
import { ControlesProyeccion } from "@/components/ControlesProyeccion";
import { parseVerse } from "@/lib/parseVerse";
import { fetchVerses, referenciaPasaje, type VerseData } from "@/lib/api";
import { useProyeccion } from "@/hook/useProyeccion";

const searchSchema = z.object({
  q: fallback(z.string(), "").default(""),
});

export const Route = createFileRoute("/versiculo")({
  validateSearch: zodValidator(searchSchema),
  component: VersePage,
});

/**
 * "portada" muestra solo la referencia del capítulo en grande, para que la
 * congregación alcance a ubicarse antes de que aparezca el primer verso.
 * Se sale de ella a mano: no avanza sola.
 */
type Fase = "portada" | "versiculos";

function VersePage() {
  const { q } = Route.useSearch();
  const navigate = useNavigate();

  const [verses, setVerses] = useState<VerseData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fase, setFase] = useState<Fase>("portada");
  const [query, setQuery] = useState(q);
  /** El mouse está sobre la franja superior: solo entonces se ve la barra. */
  const [barraHover, setBarraHover] = useState(false);

  const proyeccion = useProyeccion({ total: verses.length });
  const { setIndice, reiniciar, mostrarControles, setAutoPlay } = proyeccion;

  const handleSearch = () => {
    if (!query.trim()) return;
    navigate({ to: "/versiculo", search: { q: query.trim() } });
  };

  useEffect(() => {
    if (!q) return;
    setLoading(true);
    setError(null);
    setFase("portada");
    setAutoPlay(false);
    reiniciar();

    fetchVerses(q)
      .then(setVerses)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [q, reiniciar, setAutoPlay]);

  const comenzar = useCallback(() => {
    setFase("versiculos");
    setIndice(0);
  }, [setIndice]);

  // Navegación por teclado: → avanza (y sale de la portada), ← retrocede,
  // espacio alterna la reproducción automática.
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key)) {
        e.preventDefault();
        if (e.key === " ") {
          if (fase === "portada") comenzar();
          else setAutoPlay((p) => !p);
        } else if (fase === "portada") {
          comenzar();
        } else {
          proyeccion.avanzar();
        }
        mostrarControles();
      } else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) {
        e.preventDefault();
        if (fase === "versiculos" && proyeccion.indice === 0) {
          setFase("portada");
        } else if (fase === "versiculos") {
          proyeccion.retroceder();
        }
        mostrarControles();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [fase, comenzar, mostrarControles, setAutoPlay, proyeccion]);

  const versiculoActual = verses[proyeccion.indice];

  // Misma referencia en la portada y bajo cada verso: es la que se anuncia
  // en voz alta, y así la congregación no ve dos rótulos distintos.
  const referencia = referenciaPasaje(verses[0], q);

  const proyectando = fase === "versiculos" && !!versiculoActual;
  // Al entrar al versículo la barra desaparece de inmediato: la pared queda
  // limpia. Vuelve solo si el operador acerca el mouse al borde superior.
  const mostrarBarraSuperior = !proyectando || barraHover;

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-background">
      {/* Barra de progreso del intervalo */}
      {proyeccion.autoPlay && verses.length > 1 && (
        <div className="absolute top-0 left-0 z-30 h-1 w-full bg-muted">
          <div
            className="h-full bg-primary"
            style={{ width: `${proyeccion.progreso * 100}%` }}
          />
        </div>
      )}

      {/* Franja sensible al mouse en el borde superior. Es más alta que la
          barra para que aparezca un poco antes de llegar a ella. */}
      <div
        className="absolute inset-x-0 top-0 z-20 h-24"
        onMouseEnter={() => setBarraHover(true)}
        onMouseLeave={() => setBarraHover(false)}
      >
      {/* Barra superior */}
      <motion.div
        animate={{ opacity: mostrarBarraSuperior ? 1 : 0 }}
        transition={{ duration: 0.25 }}
        className={`flex items-center justify-between gap-4 border-b border-border/50 bg-background/80 px-6 py-3 backdrop-blur-sm ${
          mostrarBarraSuperior ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <Link
          to="/buscar"
          className="flex shrink-0 items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Buscar otro
        </Link>

        <div className="flex max-w-xl flex-1 items-center gap-2 rounded-full border border-border bg-secondary/60 px-4">
          <BookOpen className="h-4 w-4 shrink-0 text-primary" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              // Evita que las flechas del navegador muevan el cursor y a la vez
              // pasen de versículo mientras se escribe.
              e.stopPropagation();
              if (e.key === "Enter") handleSearch();
            }}
            placeholder="Ej: Juan 3:16, Salmos 23, 1 Pedro 1:5-7"
            className="flex-1 bg-transparent py-2.5 font-body text-base text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
          />
          <button
            onClick={handleSearch}
            aria-label="Buscar"
            className="shrink-0 text-muted-foreground transition-colors hover:text-primary"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <Link
            to="/mensajes"
            className="text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            Mensajes
          </Link>
          <Link
            to="/anuncios"
            className="text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            Anuncios
          </Link>
          <ThemeToggle />
        </div>
      </motion.div>
      </div>

      {/* Escenario. Lo normal es que el verso quepa entero y quede centrado
          (de eso se encarga el `my-auto` de cada hijo). Cuando no cabe —versos
          largos como Romanos 2— aparece el scroll en vez de recortar el texto:
          los márgenes automáticos se anulan solos y nada queda fuera. */}
      <div className="scroll-discreto flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-8 py-10">
        {loading && (
          <div className="my-auto flex flex-col items-center gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-muted-foreground">Buscando versículos...</p>
          </div>
        )}

        {error && (
          <div className="my-auto flex flex-col items-center gap-4 text-center">
            <p className="text-xl text-destructive">{error}</p>
            <Link
              to="/buscar"
              className="rounded-full border border-gold-subtle bg-primary/10 px-6 py-3 text-primary transition-all hover:bg-primary/20"
            >
              Intentar de nuevo
            </Link>
          </div>
        )}

        {!loading && !error && verses.length > 0 && (
          <AnimatePresence mode="wait">
            {fase === "portada" ? (
              <motion.button
                key="portada"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.04 }}
                transition={{ duration: 0.5 }}
                onClick={comenzar}
                className="my-auto flex cursor-pointer flex-col items-center text-center"
              >
                <p className="mb-6 text-sm tracking-[0.3em] uppercase text-muted-foreground">
                  Leamos juntos
                </p>
                <h1 className="text-gold-gradient font-display text-6xl leading-none font-bold md:text-8xl lg:text-9xl">
                  {referencia}
                </h1>
                <p className="mt-10 text-sm text-muted-foreground/70">
                  {verses.length === 1
                    ? "1 versículo"
                    : `${verses.length} versículos`}
                  {" · "}
                  Toca o presiona → para comenzar
                </p>
              </motion.button>
            ) : (
              versiculoActual && (
                <motion.div
                  key={proyeccion.indice}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -30 }}
                  transition={{ duration: 0.5 }}
                  className="my-auto flex max-w-[90rem] flex-col items-center text-center"
                >
                  <blockquote className="mb-6 font-display text-4xl leading-tight font-light text-foreground md:text-6xl md:leading-tight lg:text-7xl lg:leading-tight">
                    {/* El número del verso va pegado al texto: evita tener
                        que deducirlo del contador o de la referencia. */}
                    {versiculoActual.verse != null && (
                      <span className="mr-3 align-super font-display text-2xl font-semibold text-primary md:text-4xl">
                        {versiculoActual.verse}
                      </span>
                    )}
                    <span className="text-primary">“</span>
                    {parseVerse(versiculoActual.text)}
                    <span className="text-primary">”</span>
                  </blockquote>

                  <p className="text-gold-gradient font-display text-3xl font-semibold md:text-5xl">
                    {referencia}
                  </p>
                </motion.div>
              )
            )}
          </AnimatePresence>
        )}

        {!loading && !error && verses.length === 0 && q && (
          <p className="my-auto text-muted-foreground">
            No se encontraron resultados.
          </p>
        )}
      </div>

      {proyectando && verses.length > 1 && (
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
          total={verses.length}
          onAnterior={() => {
            if (proyeccion.indice === 0) setFase("portada");
            else proyeccion.retroceder();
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
          etiquetaPosicion={`${proyeccion.indice + 1} de ${verses.length}`}
        />
      )}
    </div>
  );
}
