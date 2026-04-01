import type { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { extractPublicProductData } from "../services/productExtractor.js";
import { generateLandingPageCopy } from "../services/pageGenerator.js";
import { generateUniqueSlug } from "../utils/slug.js";

const createSchema = z.object({
  affiliateUrl: z.string().url()
});

export async function createLandingPage(req: Request, res: Response): Promise<void> {
  const userId = req.userId!;
  const { affiliateUrl } = createSchema.parse(req.body);

  const extracted = await extractPublicProductData(affiliateUrl);
  const generated = await generateLandingPageCopy(extracted);
  const slug = await generateUniqueSlug(extracted.title);

  const created = await prisma.$transaction(async (tx) => {
    const product = await tx.product.create({
      data: {
        ownerId: userId,
        affiliateUrl,
        sourceUrl: extracted.sourceUrl,
        title: extracted.title,
        description: extracted.description,
        imageUrl: extracted.imageUrl,
        price: extracted.price,
        extractedData: extracted
      }
    });

    return tx.landingPage.create({
      data: {
        ownerId: userId,
        productId: product.id,
        slug,
        title: generated.title,
        subtitle: generated.subtitle,
        benefits: generated.benefits,
        ctaText: generated.ctaText,
        heroImageUrl: extracted.imageUrl,
        sections: generated.sections
      }
    });
  });

  res.status(201).json({
    id: created.id,
    slug: created.slug,
    publicUrl: `/lp/${created.slug}`
  });
}

export async function listMyLandingPages(req: Request, res: Response): Promise<void> {
  const pages = await prisma.landingPage.findMany({
    where: { ownerId: req.userId },
    include: { product: true },
    orderBy: { createdAt: "desc" }
  });

  res.json({ pages });
}

export async function getPublicLandingPage(req: Request, res: Response): Promise<void> {
  const page = await prisma.landingPage.findUnique({
    where: { slug: req.params.slug },
    include: { product: true }
  });

  if (!page) {
    res.status(404).json({ error: "Página não encontrada" });
    return;
  }

  res.json({ page });
}

export async function trackPrimaryCtaClick(req: Request, res: Response): Promise<void> {
  const bodySchema = z.object({
    slug: z.string().min(2)
  });

  const { slug } = bodySchema.parse(req.body);
  const page = await prisma.landingPage.findUnique({ where: { slug } });

  if (!page) {
    res.status(404).json({ error: "Página não encontrada" });
    return;
  }

  await prisma.ctaClickEvent.create({
    data: {
      userId: page.ownerId,
      landingPageId: page.id,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] ?? null,
      referer: req.headers.referer ?? null
    }
  });

  res.status(204).send();
}
