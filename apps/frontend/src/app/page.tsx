import Link from "next/link";

export default function HomePage() {
  return (
    <section className="space-y-5">
      <h1 className="text-3xl font-bold">Self Sell MVP</h1>
      <p className="text-slate-300">Crie landing pages originais para produtos de afiliado com slug único.</p>
      <Link className="text-emerald-300 underline" href="/login">
        Entrar no painel
      </Link>
    </section>
  );
}
