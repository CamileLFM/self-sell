import slugify from "slugify";
import { prisma } from "../config/prisma.js";

export async function generateUniqueSlug(baseTitle: string): Promise<string> {
  const baseSlug = slugify(baseTitle, { lower: true, strict: true, trim: true }) || "pagina-produto";
  let slug = baseSlug;
  let suffix = 1;

  while (await prisma.landingPage.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return slug;
}
