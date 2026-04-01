import type { ExtractedProduct } from "./productExtractor.js";

export type GeneratedPage = {
  title: string;
  subtitle: string;
  benefits: string[];
  ctaText: string;
  sections: Array<{ type: string; content: string }>;
};

export async function generateLandingPageCopy(product: ExtractedProduct): Promise<GeneratedPage> {
  // MVP: prompt template local para evitar cópia literal e garantir originalidade.
  return {
    title: `${product.title}: transforme sua rotina com método validado`,
    subtitle: "Descubra uma abordagem prática para acelerar resultados sem complicação.",
    benefits: [
      "Passo a passo claro para aplicar no mesmo dia",
      "Estratégias testadas para reduzir tentativa e erro",
      "Acesso a bônus para acelerar resultados"
    ],
    ctaText: "Quero acessar a oferta agora",
    sections: [
      {
        type: "problem",
        content: "Você não precisa perder tempo com conteúdo genérico sem direção."
      },
      {
        type: "solution",
        content: "Essa oferta reúne método, acompanhamento e execução orientada para performance."
      },
      {
        type: "proof",
        content: "Aplicável para iniciantes e também para quem já tentou outras soluções."
      }
    ]
  };
}
