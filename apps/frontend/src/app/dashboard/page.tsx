"use client";

import { useEffect, useState } from "react";
import { GenerateForm } from "../../components/generate-form";

export default function DashboardPage() {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    setToken(localStorage.getItem("token"));
  }, []);

  if (!token) {
    return <p>Faça login para gerar landing pages.</p>;
  }

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Painel</h1>
      <GenerateForm token={token} />
    </section>
  );
}
