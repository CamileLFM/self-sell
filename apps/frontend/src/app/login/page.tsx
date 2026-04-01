"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiFetch } from "../../lib/api";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    try {
      const data = await apiFetch<{ token: string }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });

      localStorage.setItem("token", data.token);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível entrar");
    }
  }

  return (
    <form className="mx-auto max-w-md space-y-3 rounded-xl bg-slate-900 p-6" onSubmit={handleSubmit}>
      <h1 className="text-xl font-bold">Login</h1>
      <input
        className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2"
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2"
        type="password"
        placeholder="Senha"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button className="rounded-md bg-emerald-500 px-4 py-2 font-semibold text-slate-900" type="submit">
        Entrar
      </button>
      {error && <p className="text-red-300">{error}</p>}
    </form>
  );
}
