import { CategoryTiles } from "@/components/shop/CategoryTiles";
import { MenuView } from "@/components/shop/MenuView";
import { getCatalog, getCategories } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";

export default async function AllDrinksPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";
  const [settings, categories, catalog] = await Promise.all([getSettings(), getCategories(), getCatalog()]);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const products = words.length
    ? catalog.filter((p) => {
        const haystack = `${p.name} ${p.categoryName} ${p.description} ${p.variants.map((v) => v.label).join(" ")}`.toLowerCase();
        return words.every((w) => haystack.includes(w));
      })
    : catalog;

  return (
    <MenuView
      title={query ? `Results for "${query}"` : "All drinks"}
      note={settings.priceNote}
      currency={settings.currency}
      products={products}
      intro={query ? undefined : <CategoryTiles categories={categories} />}
      emptyText={query ? `No drinks match "${query}". Try another name, or call us and we'll find it.` : "The menu is being updated. Please check back soon."}
    />
  );
}
