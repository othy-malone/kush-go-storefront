import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { PageTitle } from "../../../ui";
import { ProductForm } from "../ProductForm";

export const metadata = { title: "Edit product" };

export default async function EditProductPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  // Checked here as well as in the layout: Next.js can render a page without re-running its layout.
  await requireAdmin();
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  const [product, categories, settings] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { variants: { orderBy: { sortOrder: "asc" } } } }),
    db.category.findMany({ orderBy: { sortOrder: "asc" } }),
    getSettings(),
  ]);
  if (!product) notFound();

  return (
    <>
      <Link href="/admin/products" className="text-muted hover:text-flame">
        ← Products
      </Link>
      <div className="mt-3">
        <PageTitle>{product.name}</PageTitle>
      </div>
      {created && <p className="mt-4 border border-green-300 bg-green-50 px-4 py-3 text-green-900">Product added. It&apos;s live in the shop.</p>}
      <ProductForm
        key={product.id}
        categories={categories}
        currency={settings.currency}
        initial={{
          id: product.id,
          name: product.name,
          categoryId: product.categoryId,
          description: product.description,
          abv: product.abv,
          image: product.image,
          active: product.active,
          variants: product.variants.map((v) => ({ id: v.id, label: v.label, price: v.price, inStock: v.inStock })),
        }}
      />
    </>
  );
}
