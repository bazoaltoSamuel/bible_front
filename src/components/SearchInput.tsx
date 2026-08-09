import { useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { useState } from "react";

export default function SearchInput({ queryParams = "" }: { queryParams?: string }) {

  const [query, setQuery] = useState(queryParams);
  const navigate = useNavigate();

  const handleSearch = (searchQuery?: string) => {
    const q = searchQuery || query;
    if (!q.trim()) return;
    navigate({
      to: "/versiculo",
      search: { q: q.trim() },
    });
  };

  return (
    < motion.div
      initial={{ scale: 0.95 }}
      animate={{ scale: 1 }}
      transition={{ delay: 0.3 }}
      className="glow-gold relative w-full rounded-2xl border border-gold-subtle bg-card p-2"
    >
      <div className="flex items-center">
        <Search className="ml-4 h-6 w-6 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="Ej: Juan 3:16, Salmos 23, 1 Pedro 1:5-7"
          className="flex-1 bg-transparent px-4 py-4 font-body text-xl text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
          autoFocus
        />
        <button
          onClick={() => handleSearch()}
          className="rounded-xl bg-primary px-6 py-3 font-display text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 hover:scale-105"
        >
          Buscar
        </button>
      </div>
    </motion.div >
  )
}