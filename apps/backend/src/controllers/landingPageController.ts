import type { Request, Response } from "express";
import { z } from "zod";
import { pool, query } from "../db/postgres.js";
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

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const productResult = await client.query<{ id: string }>(
      `INSERT INTO products (
        owner_id, affiliate_url, source_url, title, description, image_url, price, extracted_data
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id`,
      [
        userId,
        affiliateUrl,
        extracted.sourceUrl,
        extracted.title,
        extracted.description,
        extracted.imageUrl,
        extracted.price,
        JSON.stringify(extracted)
      ]
    );

    const landingResult = await client.query<{ id: string; slug: string }>(
      `INSERT INTO landing_pages (
        owner_id, product_id, slug, title, subtitle, benefits, cta_text, hero_image_url, sections
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING id, slug`,
      [
        userId,
        productResult.rows[0].id,
        slug,
        generated.title,
        generated.subtitle,
        JSON.stringify(generated.benefits),
        generated.ctaText,
        extracted.imageUrl,
        JSON.stringify(generated.sections)
      ]
    );

    await client.query("COMMIT");

    res.status(201).json({
      id: landingResult.rows[0].id,
      slug: landingResult.rows[0].slug,
      publicUrl: `/lp/${landingResult.rows[0].slug}`
    });
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

type MyPageRow = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  created_at: string;
  product_title: string;
  affiliate_url: string;
};

export async function listMyLandingPages(req: Request, res: Response): Promise<void> {
  const pages = await query<MyPageRow>(
    `SELECT
      lp.id,
      lp.slug,
      lp.title,
      lp.subtitle,
      lp.created_at,
      p.title AS product_title,
      p.affiliate_url
    FROM landing_pages lp
    INNER JOIN products p ON p.id = lp.product_id
    WHERE lp.owner_id = $1
    ORDER BY lp.created_at DESC`,
    [req.userId]
  );

  res.json({ pages });
}

type PublicPageRow = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  benefits: string[];
  sections: Array<{ type: string; content: string }>;
  cta_text: string;
  affiliate_url: string;
};

export async function getPublicLandingPage(req: Request, res: Response): Promise<void> {
  const pages = await query<PublicPageRow>(
    `SELECT
      lp.id,
      lp.slug,
      lp.title,
      lp.subtitle,
      lp.benefits,
      lp.sections,
      lp.cta_text,
      p.affiliate_url
    FROM landing_pages lp
    INNER JOIN products p ON p.id = lp.product_id
    WHERE lp.slug = $1
    LIMIT 1`,
    [req.params.slug]
  );

  const page = pages[0];

  if (!page) {
    res.status(404).json({ error: "Página não encontrada" });
    return;
  }

  res.json({
    page: {
      id: page.id,
      slug: page.slug,
      title: page.title,
      subtitle: page.subtitle,
      benefits: page.benefits,
      sections: page.sections,
      ctaText: page.cta_text,
      product: { affiliateUrl: page.affiliate_url }
    }
  });
}

export async function trackPrimaryCtaClick(req: Request, res: Response): Promise<void> {
  const bodySchema = z.object({
    slug: z.string().min(2)
  });

  const { slug } = bodySchema.parse(req.body);

  const pages = await query<{ id: string; owner_id: string }>(
    "SELECT id, owner_id FROM landing_pages WHERE slug = $1 LIMIT 1",
    [slug]
  );

  const page = pages[0];

  if (!page) {
    res.status(404).json({ error: "Página não encontrada" });
    return;
  }

  await query(
    `INSERT INTO cta_click_events (user_id, landing_page_id, ip_address, user_agent, referer)
     VALUES ($1, $2, $3, $4, $5)`,
    [page.owner_id, page.id, req.ip ?? null, req.headers["user-agent"] ?? null, req.headers.referer ?? null]
  );

  res.status(204).send();
}
