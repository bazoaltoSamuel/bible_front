import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { BookOpen, CalendarDays, MessageSquareQuote, Search } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";
import { ThemeToggle } from "@/components/ThemeToogle";

export const Route = createFileRoute("/")({
  component: LandingPage,
});

function LandingPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden">
      {/* Theme toggle */}
      <ThemeToggle className="absolute right-6 top-6 z-20" />

      {/* Background */}
      <img
        src={heroBg}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        width={1920}
        height={1080}
      />
      <div className="absolute inset-0 bg-background/70" />

      {/* Content */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="relative z-10 flex flex-col items-center px-6 text-center"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="mb-8 flex h-20 w-20 items-center justify-center rounded-full border border-gold-subtle bg-secondary/50 backdrop-blur-sm"
        >
          <BookOpen className="h-10 w-10 text-primary" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mb-4 text-sm tracking-[0.3em] uppercase text-muted-foreground"
        >
          Iglesia Evangélica Pentecostal
        </motion.p>

        <h1 className="text-gold-gradient mb-2 font-display text-5xl font-bold leading-tight md:text-7xl lg:text-8xl">
          Jesucristo
        </h1>
        <h2 className="text-gold-gradient mb-8 font-display text-3xl font-light italic md:text-4xl lg:text-5xl">
          La Vid Verdadera
        </h2>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mb-12 max-w-lg text-lg text-muted-foreground"
        >
          «Yo soy la vid verdadera, y mi Padre es el labrador.»
          <span className="mt-1 block text-sm text-primary">— Juan 15:1</span>
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="flex flex-col items-center gap-4 sm:flex-row"
        >
          <Link
            to="/buscar"
            className="glow-gold group inline-flex items-center gap-3 rounded-full border border-gold-subtle bg-primary/10 px-8 py-4 font-display text-lg text-primary transition-all duration-300 hover:bg-primary/20 hover:scale-105"
          >
            <Search className="h-5 w-5" />
            Buscar en la Palabra
          </Link>

          <Link
            to="/mensajes"
            className="group inline-flex items-center gap-3 rounded-full border border-border bg-secondary/60 px-8 py-4 font-display text-lg text-secondary-foreground backdrop-blur-sm transition-all duration-300 hover:border-primary/50 hover:text-primary"
          >
            <MessageSquareQuote className="h-5 w-5" />
            Mensajes
          </Link>

          <Link
            to="/anuncios"
            className="group inline-flex items-center gap-3 rounded-full border border-border bg-secondary/60 px-8 py-4 font-display text-lg text-secondary-foreground backdrop-blur-sm transition-all duration-300 hover:border-primary/50 hover:text-primary"
          >
            <CalendarDays className="h-5 w-5" />
            Anuncios
          </Link>
        </motion.div>
      </motion.div>

      {/* Bottom decoration */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-8 z-10 text-xs tracking-widest uppercase text-muted-foreground/50"
      >
        Toda la Escritura es inspirada por Dios — 2 Timoteo 3:16
      </motion.div>
    </div>
  );
}
