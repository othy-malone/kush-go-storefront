import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageTitle } from "../../ui";
import { AddCategory, CategoryRow } from "./CategoryForms";

export const metadata = { title: "Categories" };

export default async function CategoriesPage() {
  // Checked here as well as in the layout: Next.js can render a page without re-running its layout.
  await requireAdmin();
  const categories = await db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });
  return (
    <>
      <PageTitle>Categories</PageTitle>
      <p className="mt-3 text-muted">These are the tabs along the top of the shop, in this order. Hidden categories disappear from the shop with their products. The photo appears on the home-page tile and at the top of the category page; wide (16:10) photos on a light background look best.</p>
      <ul className="mt-6 divide-y divide-line border border-line bg-white">
        {categories.map((c, index) => (
          <CategoryRow
            key={c.id}
            category={{ id: c.id, name: c.name, slug: c.slug, active: c.active, image: c.image, products: c._count.products }}
            first={index === 0}
            last={index === categories.length - 1}
          />
        ))}
      </ul>
      <AddCategory />
    </>
  );
}
