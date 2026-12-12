"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

interface SearchBarProps {
  locale: string;
  currentSearch?: string;
}

export default function SearchBar({ locale, currentSearch }: SearchBarProps) {
  const router = useRouter();
  const [search, setSearch] = useState(currentSearch || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) {
      params.set("search", search.trim());
    }
    router.push(`/${locale}/actualites${params.toString() ? `?${params}` : ""}`);
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Rechercher des actualités..."
        className="w-full pl-12 pr-4 py-3 bg-night border border-line rounded-lg text-chalk placeholder:text-chalk/40 focus:border-gold focus:outline-none transition-colors"
      />
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-chalk/40" />
    </form>
  );
}
