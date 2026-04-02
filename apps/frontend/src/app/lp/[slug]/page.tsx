import { CtaButton } from "../../../components/cta-button";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

type PageData = {
  page: {
    slug: string;
    title: string;
    subtitle: string;
    benefits: string[];
    sections: Array<{ type: string; content: string }>;
    ctaText: string;
    product: { affiliateUrl: string };
  };
};

export default async function PublicLandingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const response = await fetch(`${API_URL}/api/landing-pages/public/${slug}`, { cache: "no-store" });

  if (!response.ok) {
    return <p>Página não encontrada.</p>;
  }

  const data = (await response.json()) as PageData;

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-4xl font-bold">{data.page.title}</h1>
        <p className="text-xl text-slate-300">{data.page.subtitle}</p>
      </header>

      <ul className="list-disc space-y-2 pl-6 text-slate-200">
        {data.page.benefits.map((benefit) => (
          <li key={benefit}>{benefit}</li>
        ))}
      </ul>

      {data.page.sections.map((section) => (
        <section className="rounded-lg bg-slate-900 p-4" key={section.type}>
          <h2 className="mb-2 text-lg font-semibold capitalize">{section.type}</h2>
          <p>{section.content}</p>
        </section>
      ))}

      <CtaButton
        slug={data.page.slug}
        affiliateUrl={data.page.product.affiliateUrl}
        ctaText={data.page.ctaText}
      />
    </article>
  );
}
