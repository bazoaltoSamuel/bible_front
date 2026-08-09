import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Search, BookOpen, Loader2, Play, Pause, Timer } from "lucide-react";
import { useState, useEffect, useRef, useCallback } from "react";
import { ThemeToggle } from "@/components/ThemeToogle";
import { parseVerse } from "@/lib/parseVerse";
import SearchInput from "@/components/SearchInput";

const searchSchema = z.object({
    q: fallback(z.string(), "").default(""),
});

export const Route = createFileRoute("/versiculo")({
    validateSearch: zodValidator(searchSchema),
    component: VersePage,
});

interface VerseData {
    book?: string;
    chapter?: number;
    verse?: number;
    text?: string;
    [key: string]: unknown;
}

function VersePage() {
    const { q } = Route.useSearch();
    const [verses, setVerses] = useState<VerseData[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [autoPlay, setAutoPlay] = useState(false);
    const [interval, setIntervalSec] = useState(8);
    const [showControls, setShowControls] = useState(true);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const controlsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);


    const [query, setQuery] = useState(q);
    const navigate = useNavigate();

    const handleSearch = () => {
        const q = query;
        if (!q.trim()) return;
        navigate({
            to: "/versiculo",
            search: { q: q.trim() },
        });
    };

    // Auto-hide controls after inactivity
    const resetControlsTimer = useCallback(() => {
        setShowControls(true);
        if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current);
        if (autoPlay) {
            controlsTimerRef.current = setTimeout(() => setShowControls(false), 3000);
        }
    }, [autoPlay]);

    useEffect(() => {
        const handler = () => resetControlsTimer();
        window.addEventListener("mousemove", handler);
        window.addEventListener("touchstart", handler);
        return () => {
            window.removeEventListener("mousemove", handler);
            window.removeEventListener("touchstart", handler);
        };
    }, [resetControlsTimer]);

    // Auto-play timer
    useEffect(() => {
        if (!autoPlay || verses.length <= 1) return;
        timerRef.current = setTimeout(() => {
            setCurrentIndex((i) => (i + 1) % verses.length);
        }, interval * 1000);
        return () => { if (timerRef.current) clearTimeout(timerRef.current); };
    }, [autoPlay, currentIndex, interval, verses.length]);

    // Progress bar state
    const [progress, setProgress] = useState(0);
    useEffect(() => {
        if (!autoPlay) { setProgress(0); return; }
        setProgress(0);
        const start = Date.now();
        const dur = interval * 1000;
        const frame = () => {
            const elapsed = Date.now() - start;
            setProgress(Math.min(elapsed / dur, 1));
            if (elapsed < dur) requestAnimationFrame(frame);
        };
        const raf = requestAnimationFrame(frame);
        return () => cancelAnimationFrame(raf);
    }, [autoPlay, currentIndex, interval]);

    useEffect(() => {
        if (!q) return;
        setLoading(true);
        setError(null);
        setCurrentIndex(0);

        fetch(`http://localhost:4000/bibles/verses?query=${encodeURIComponent(q)}`)
            .then((res) => {
                if (!res.ok) throw new Error("No se encontraron versículos");
                return res.json();
            })
            .then((data) => {
                const arr = Array.isArray(data) ? data : data.verses ? data.verses : [data];
                setVerses(arr);
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [q]);

    // Keyboard navigation
    useEffect(() => {
        if (verses.length <= 1) return;
        const handler = (e: KeyboardEvent) => {
            if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                setCurrentIndex((i) => Math.min(i + 1, verses.length - 1));
                resetControlsTimer();
            } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                setCurrentIndex((i) => Math.max(i - 1, 0));
                resetControlsTimer();
            } 
            //else if (e.key === " ") {
            //    e.preventDefault();
            //    setAutoPlay((p) => !p);
            //    resetControlsTimer();
            //}
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [verses.length, resetControlsTimer]);

    const currentVerse = verses[currentIndex];

    return (
        <div className="flex min-h-screen flex-col bg-background">
            {/* Top bar */}
            <div className="flex items-center justify-between border-b border-border/50 px-6 py-4">
                <Link
                    to="/buscar"
                    className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Buscar otro
                </Link>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <div className="flex items-center">

                        <BookOpen className="h-4 w-4 text-primary" />
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                            placeholder="Ej: Juan 3:16, Salmos 23, 1 Pedro 1:5-7"
                            className="flex-1 bg-transparent px-4 py-4 font-body text-xl text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
                            autoFocus
                        />
                        <Search 
                            onClick={() => handleSearch()}
                            className="h-4 w-4 flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary" />
                    </div>
                </div>
                <ThemeToggle />
            </div>

            {/* Main content */}
            <div className="flex flex-1 flex-col items-center justify-center px-8 py-12">
                {loading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col items-center gap-4"
                    >
                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                        <p className="text-muted-foreground">Buscando versículos...</p>
                    </motion.div>
                )}

                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col items-center gap-4 text-center"
                    >
                        <p className="text-xl text-destructive">{error}</p>
                        <Link
                            to="/buscar"
                            className="rounded-full border border-gold-subtle bg-primary/10 px-6 py-3 text-primary transition-all hover:bg-primary/20"
                        >
                            Intentar de nuevo
                        </Link>
                    </motion.div>
                )}

                {!loading && !error && currentVerse && (
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentIndex}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -30 }}
                            transition={{ duration: 0.5 }}
                            className="flex max-w-5xl flex-col items-center text-center"
                        >
                            {/* Verse text - large for projection */}
                            <blockquote className="mb-8 font-display text-4xl leading-tight font-light text-foreground md:text-6xl md:leading-tight lg:text-6xl lg:leading-tight">
                                <span className="text-primary">"</span>
                                {parseVerse(currentVerse.text)}
                                <span className="text-primary">"</span>
                            </blockquote>

                            {/* Reference */}
                            <p className="text-gold-gradient font-display text-2xl font-semibold md:text-4xl">
                                — {currentVerse.book || q}
                                {currentVerse.chapter ? ` ${currentVerse.chapter}` : ""}
                                {currentVerse.verse ? `:${currentVerse.verse}` : ""}
                            </p>
                        </motion.div>
                    </AnimatePresence>
                )}

                {!loading && !error && verses.length === 0 && q && (
                    <p className="text-muted-foreground">No se encontraron resultados.</p>
                )}
            </div>

            {/* Auto-play progress bar */}
            {autoPlay && verses.length > 1 && (
                <div className="absolute top-0 left-0 h-1 w-full bg-muted">
                    <motion.div
                        className="h-full bg-primary"
                        style={{ width: `${progress * 100}%` }}
                        transition={{ duration: 0 }}
                    />
                </div>
            )}

            {/* Bottom controls */}
            {verses.length > 1 && (
                <motion.div
                    initial={{ opacity: 1 }}
                    animate={{ opacity: showControls ? 1 : 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex flex-col items-center gap-4 pb-8"
                >
                    {/* Auto-play controls */}
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => { setAutoPlay(!autoPlay); resetControlsTimer(); }}
                            className={`flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-display transition-all ${autoPlay
                                ? "border-primary bg-primary/20 text-primary glow-gold"
                                : "border-border bg-secondary text-muted-foreground hover:border-primary/50 hover:text-primary"
                                }`}
                        >
                            {autoPlay ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                            {autoPlay ? "Pausar" : "Auto"}
                        </button>

                        <div className="flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-2">
                            <Timer className="h-3.5 w-3.5 text-muted-foreground" />
                            {[5, 8, 12, 15].map((sec) => (
                                <button
                                    key={sec}
                                    onClick={() => setIntervalSec(sec)}
                                    className={`rounded-full px-2.5 py-1 text-xs transition-all ${interval === sec
                                        ? "bg-primary text-primary-foreground"
                                        : "text-muted-foreground hover:text-foreground"
                                        }`}
                                >
                                    {sec}s
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Navigation */}
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => { setCurrentIndex((i) => Math.max(i - 1, 0)); resetControlsTimer(); }}
                            disabled={currentIndex === 0 && !autoPlay}
                            className="rounded-full border border-border p-2 text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-30"
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </button>

                        <div className="flex items-center gap-2">
                            {verses.map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => { setCurrentIndex(i); resetControlsTimer(); }}
                                    className={`h-2 rounded-full transition-all ${i === currentIndex
                                        ? "w-6 bg-primary"
                                        : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                                        }`}
                                />
                            ))}
                        </div>

                        <button
                            onClick={() => { setCurrentIndex((i) => Math.min(i + 1, verses.length - 1)); resetControlsTimer(); }}
                            disabled={currentIndex === verses.length - 1 && !autoPlay}
                            className="rounded-full border border-border p-2 text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-30"
                        >
                            <ArrowLeft className="h-5 w-5 rotate-180" />
                        </button>

                        <span className="ml-4 text-xs text-muted-foreground">
                            {currentIndex + 1} / {verses.length}
                        </span>
                    </div>
                </motion.div>
            )}
        </div>
    );
}
