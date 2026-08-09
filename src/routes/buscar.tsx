import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { BookOpen, ArrowLeft } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { ThemeToggle } from "@/components/ThemeToogle";
import SearchInput from "@/components/SearchInput";

export const Route = createFileRoute("/buscar")({
  component: SearchPage,
});

const SUGGESTIONS = [
  "Juan 3:16",
  "Salmos 23",
  "1 Pedro 1:5-7",
  "Romanos 8:28",
  "Filipenses 4:13",
  "Isaías 41:10",
  "Proverbios 3:5-6",
  "Mateo 11:28",
];

function SearchPage() {
  const navigate = useNavigate();

  const handleSearch = (searchQuery?: string) => {
    const q = searchQuery!;
    if (!q.trim()) return;
    navigate({
      to: "/versiculo",
      search: { q: q.trim() },
    });
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6">
      {/* Back button */}
      <Link
        to="/"
        className="absolute left-6 top-6 flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Inicio
      </Link>

      {/* Theme toggle */}
      <ThemeToggle className="absolute right-6 top-6" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex w-full max-w-2xl flex-col items-center"
      >
        <BookOpen className="mb-6 h-12 w-12 text-primary" />

        <h1 className="text-gold-gradient mb-2 font-display text-4xl font-bold md:text-5xl">
          Buscar Versículo
        </h1>
        <p className="mb-10 text-muted-foreground">
          Escribe la referencia bíblica que deseas proyectar
        </p>

        {/* Search input */}
        <SearchInput/>

        {/* Suggestions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-8"
        >
          <p className="mb-3 text-center text-xs tracking-widest uppercase text-muted-foreground/70">
            Sugerencias
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => handleSearch(s)}
                className="rounded-full border border-border bg-secondary px-4 py-2 text-sm text-secondary-foreground transition-all hover:border-primary/50 hover:text-primary"
              >
                {s}
              </button>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
