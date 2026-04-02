"use client";

import { useState } from "react";
import { apiFetch } from "../lib/api";

type Props = { token: string };

export function GenerateForm({ token }: Props) {
  const [affiliateUrl, setAffiliateUrl] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    try {
      const data = await apiFetch<{ slug: string; publicUrl: string }>("/api/landing-pages/generate", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ affiliateUrl })
      });

      setResult(data.publicUrl);
      setAffiliateUrl("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao gerar página");
    }
  }

  return (
    <form className="space-y-3 rounded-xl bg-slate-900 p-6" onSubmit={handleSubmit}>
      <label className="block text-sm text-slate-300">Link de afiliado</label>
      <input
        className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2"
        placeholder="https://..."
        value={affiliateUrl}
        onChange={(e) => setAffiliateUrl(e.target.value)}
        required
      />
      <button className="rounded-md bg-emerald-500 px-4 py-2 font-semibold text-slate-900" type="submit">
        Gerar landing page
      </button>

      {result && <p className="text-emerald-300">Página criada em: {result}</p>}
      {error && <p className="text-red-300">{error}</p>}
    </form>
  );
}
