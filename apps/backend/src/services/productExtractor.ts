export type ExtractedProduct = {
  title: string;
  description: string;
  imageUrl: string | null;
  price: string | null;
  sourceUrl: string;
};

export async function extractPublicProductData(url: string): Promise<ExtractedProduct> {
  // MVP: simulação de scraping com fallback seguro.
  // Em produção: substituir por crawler com Playwright + parser respeitando robots/termos.
  const hostname = new URL(url).hostname.replace("www.", "");

  return {
    title: `Oferta especial em ${hostname}`,
    description:
      "Produto digital com foco em resultado rápido, suporte e materiais complementares.",
    imageUrl: null,
    price: null,
    sourceUrl: url
  };
}
