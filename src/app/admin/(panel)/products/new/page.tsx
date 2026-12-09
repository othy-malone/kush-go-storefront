import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { PageTitle } from "../../../ui";
import { ProductForm } from "../ProductForm";

export const metadata = { title: "Add product" };

export default async function NewProductPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  // Checked here as well as in the layout: Next.js can render a page without re-running its layout.
  await requireAdmin();
  const { category } = await searchParams;
  const [categories, settings] = await Promise.all([db.category.findMany({ orderBy: { sortOrder: "asc" } }), getSettings()]);
  const preselected = categories.find((c) => c.id === category)?.id ?? "";

  return (
    <>
      <Link href="/admin/products" className="text-muted hover:text-flame">
        ← Products
      </Link>
      <div className="mt-3">
        <PageTitle>Add product</PageTitle>
      </div>
      <ProductForm
        categories={categories}
        currency={settings.currency}
        initial={{
          id: null,
          name: "",
          categoryId: preselected,
          description: "",
          abv: "",
          image: "",
          active: true,
          variants: [{ label: "750 ml", price: 0, inStock: true }],
        }}
      />
    </>
  );
}
