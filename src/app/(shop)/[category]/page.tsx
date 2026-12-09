import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MenuView } from "@/components/shop/MenuView";
import { getCatalog, getCategories } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";

type Props = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const match = (await getCategories()).find((c) => c.slug === category);
  return { title: match ? `${match.name} delivery in Juba` : "Not found" };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const [settings, categories, catalog] = await Promise.all([getSettings(), getCategories(), getCatalog()]);
  const current = categories.find((c) => c.slug === category);
  if (!current) notFound();

  return (
    <MenuView
      title={current.name}
      note={settings.priceNote}
      currency={settings.currency}
      image={current.image}
      products={catalog.filter((p) => p.categorySlug === current.slug)}
      emptyText={`No ${current.name.toLowerCase()} listed right now. Call or WhatsApp us to ask what's in stock today.`}
    />
  );
}
