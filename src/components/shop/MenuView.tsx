import type { ReactNode } from "react";
import type { CatalogProduct } from "@/lib/types";
import { ProductCard } from "./ProductCard";

export function MenuView({
  title,
  note,
  currency,
  products,
  emptyText,
  image = "",
  intro,
}: {
  title: string;
  note: string;
  currency: string;
  products: CatalogProduct[];
  emptyText: string;
  /** Category photo: shown as a banner beside the title. */
  image?: string;
  /** Shown between the title and the drinks, e.g. the category tiles on the home page. */
  intro?: ReactNode;
}) {
  return (
    <main className="mx-auto max-w-[1880px] px-3 sm:px-6">
      <header className={`glass-panel mt-6 overflow-hidden sm:mt-8 ${image ? "grid items-center md:grid-cols-[1fr_minmax(0,520px)]" : ""}`}>
        <div className="px-6 py-7 sm:px-10 sm:py-9">
          <h1 className="text-[40px] font-extrabold uppercase leading-[0.95] tracking-[-0.015em] sm:text-[64px]">{title}</h1>
          {note && <p className="mt-4 text-[17px] text-muted sm:mt-5 sm:text-[21px]">{note}</p>}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {image && <img src={image} alt="" className="aspect-[16/9] h-full w-full object-cover md:aspect-auto md:max-h-[260px]" />}
      </header>

      {intro}

      {products.length === 0 ? (
        <p className="glass-panel mt-10 px-6 py-16 text-center text-[18px] text-muted">{emptyText}</p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} currency={currency} />
          ))}
        </div>
      )}
    </main>
  );
}
