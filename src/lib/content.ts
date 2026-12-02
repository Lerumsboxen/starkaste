import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

// Artiklar och rörelser skrivs som Markdown-filer under content/.
// Innehållet ändras bara när vi publicerar, så läsningarna cachas ("use cache").
// Överst i varje fil står uppgifter om sidan (titel, beskrivning) mellan två rader med ---.
const CONTENT_DIR = path.join(process.cwd(), "content");

export type Entry = { slug: string; title: string; description: string; category?: string };

export async function listEntries(collection: string): Promise<Entry[]> {
  "use cache";
  const dir = path.join(CONTENT_DIR, collection);
  const files = (await fs.readdir(dir)).filter((f) => f.endsWith(".md"));
  const entries = await Promise.all(
    files.map(async (file) => {
      const { data } = matter(await fs.readFile(path.join(dir, file), "utf8"));
      return {
        slug: file.replace(/\.md$/, ""),
        title: String(data.title ?? file),
        description: String(data.description ?? ""),
        category: data.category ? String(data.category) : undefined,
      };
    }),
  );
  return entries.sort((a, b) => a.title.localeCompare(b.title, "sv"));
}

export async function getEntry(collection: string, slug: string): Promise<(Entry & { html: string }) | null> {
  "use cache";
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  try {
    const raw = await fs.readFile(path.join(CONTENT_DIR, collection, `${slug}.md`), "utf8");
    const { data, content } = matter(raw);
    return {
      slug,
      title: String(data.title ?? slug),
      description: String(data.description ?? ""),
      category: data.category ? String(data.category) : undefined,
      html: await marked.parse(content),
    };
  } catch {
    return null;
  }
}
