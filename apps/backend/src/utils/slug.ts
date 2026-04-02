import slugify from "slugify";
import { query } from "../db/postgres.js";

export async function generateUniqueSlug(baseTitle: string): Promise<string> {
  const baseSlug = slugify(baseTitle, { lower: true, strict: true, trim: true }) || "pagina-produto";
  let slug = baseSlug;
  let suffix = 1;

  while (true) {
    const rows = await query<{ slug: string }>("SELECT slug FROM landing_pages WHERE slug = $1 LIMIT 1", [slug]);
    if (rows.length === 0) {
      return slug;
    }
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
}
