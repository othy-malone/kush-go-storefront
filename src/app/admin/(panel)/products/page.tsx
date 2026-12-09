import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { ArrowDown, ArrowUp, Plus } from "lucide-react";
import { BottleImage } from "@/components/shop/BottleImage";
import { db } from "@/lib/db";
import { money } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import { moveProduct } from "../../actions";
import { PageTitle, primaryButton } from "../../ui";
import { ActiveToggle, StockToggle } from "./Toggles";

export const metadata = { title: "Products" };

export default async function ProductsPage() {
  // Checked here as well as in the layout: Next.js can render a page without re-running its layout.
  await requireAdmin();
  const [categories, settings] = await Promise.all([
    db.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { products: { orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { variants: { orderBy: { sortOrder: "asc" } } } } },
    }),
    getSettings(),
  ]);

  return (
    <>
      <PageTitle
        action={
          <Link href="/admin/products/new" className={primaryButton}>
            <Plus className="size-5" /> Add product
          </Link>
        }
      >
        Products & prices
      </PageTitle>
      <p className="mt-3 text-muted">Tick or untick &ldquo;In stock&rdquo; as stock changes during the day. It updates the shop straight away.</p>

      {categories.map((category) => (
        <section key={category.id} className="mt-10">
          <h2 className="flex items-baseline gap-3 font-display text-[24px] uppercase">
            {category.name}
            {!category.active && <span className="font-sans text-[13px] normal-case text-muted">(category hidden)</span>}
          </h2>
          {category.products.length === 0 ? (
            <p className="mt-3 border border-dashed border-line bg-white/60 px-4 py-6 text-center text-muted">
              No products yet.{" "}
              <Link href={`/admin/products/new?category=${category.id}`} className="text-flame hover:underline">
                Add one
              </Link>
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-line border border-line bg-white">
              {category.products.map((product, index) => (
                <li key={product.id} className={`flex flex-wrap items-center gap-4 px-4 py-3 ${product.active ? "" : "bg-sand/60"}`}>
                  <div className="w-[56px] shrink-0">
                    <BottleImage src={product.image} alt="" category={category.slug} />
                  </div>
                  <div className="min-w-[200px] flex-1">
                    <Link href={`/admin/products/${product.id}`} className="font-semibold hover:text-flame hover:underline">
                      {product.name}
                    </Link>
                    <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-[14px]">
                      {product.variants.map((variant) => (
                        <li key={variant.id} className="flex items-center gap-2">
                          <span className={variant.inStock ? "" : "text-muted line-through"}>
                            {variant.label} · {money(variant.price, settings.currency)}
                          </span>
                          <StockToggle variantId={variant.id} inStock={variant.inStock} />
                        </li>
                      ))}
                    </ul>
                  </div>
                  <ActiveToggle productId={product.id} active={product.active} />
                  <div className="flex gap-1">
                    <form action={moveProduct.bind(null, product.id, -1)}>
                      <button type="submit" disabled={index === 0} aria-label="Move up" className="border border-line p-1.5 hover:border-ink disabled:opacity-30">
                        <ArrowUp className="size-4" />
                      </button>
                    </form>
                    <form action={moveProduct.bind(null, product.id, 1)}>
                      <button
                        type="submit"
                        disabled={index === category.products.length - 1}
                        aria-label="Move down"
                        className="border border-line p-1.5 hover:border-ink disabled:opacity-30"
                      >
                        <ArrowDown className="size-4" />
                      </button>
                    </form>
                  </div>
                  <Link href={`/admin/products/${product.id}`} className="border border-line px-3 py-1.5 text-[14px] font-semibold hover:border-ink">
                    Edit
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </>
  );
}
