import Link from "next/link";
import { ChevronRight } from "lucide-react";
import credits from "@/data/photo-credits.json";
import type { CatalogCategory } from "@/lib/types";
import { TilePhoto } from "./TilePhoto";

interface Look {
  match: RegExp;
  /** Glass colour, shown while the photo loads or if it fails. */
  tint: string;
  /** Built-in photo in public/categories; a photo uploaded in the admin replaces it. */
  photo: string;
  /** Describes the photo for screen readers. */
  alt: string;
  /** CSS object-position, so the drink stays in view when the tile crops the photo. */
  position?: string;
}

/** Look for each category, matched on words in its slug so renamed or new categories still get one. Order matters: first match wins. */
const looks: Look[] = [
  { match: /whisk/, tint: "from-[#e9a24c] via-[#d9a36a]/80 to-[#c9b6a0]/70", photo: "whisky", alt: "A glass of amber whisky on ice", position: "center 55%" },
  { match: /vodka/, tint: "from-[#9fb8d0] via-[#b8cadb]/85 to-[#d7e1ea]/70", photo: "vodka", alt: "Clear vodka being poured" },
  { match: /gin/, tint: "from-[#9fb59a] via-[#b9c8b3]/85 to-[#d5ddd0]/70", photo: "gin", alt: "A gin and tonic with lemon and juniper" },
  { match: /beer|lager|cider/, tint: "from-[#c9a46a] via-[#d8b878]/85 to-[#f0c75a]/80", photo: "beer", alt: "A chilled mug of golden beer", position: "center 70%" },
  { match: /champ|sparkl|prosecco/, tint: "from-[#c9b27a] via-[#d8c99a]/85 to-[#ece3c8]/70", photo: "champagne", alt: "Champagne poured into flutes beside the bottle", position: "center 60%" },
  { match: /wine/, tint: "from-[#b56a7a] via-[#c99aa3]/85 to-[#e3c9cd]/70", photo: "wine", alt: "Red wine bottles and wine glasses" },
  { match: /tequila|mezcal/, tint: "from-[#c8c35e] via-[#d6d38e]/85 to-[#e9e6c4]/70", photo: "tequila", alt: "A tequila drink with lime", position: "center 25%" },
  { match: /rum/, tint: "from-[#a77450] via-[#c39a7c]/85 to-[#dfc8b6]/70", photo: "rum", alt: "A glass of amber rum" },
  { match: /brandy/, tint: "from-[#c27a45] via-[#d59d74]/85 to-[#ead0bb]/70", photo: "brandy", alt: "Brandy in a snifter glass in warm light" },
  { match: /cogn|cong/, tint: "from-[#9a5a33] via-[#c08a62]/85 to-[#e2c3a8]/70", photo: "cognac", alt: "Cognac in an elegant glass", position: "center 20%" },
  { match: /liqu/, tint: "from-[#b07ab8] via-[#c9a2cf]/85 to-[#e6d3e9]/70", photo: "liqueur", alt: "Colourful liqueur bottles" },
  { match: /soft|soda|juice|water|mixer/, tint: "from-[#e07a6a] via-[#e8a497]/85 to-[#f3d2c9]/70", photo: "soft-drinks", alt: "Colourful soft drink bottles" },
  { match: /extra|ice|snack/, tint: "from-[#7fb3b8] via-[#a8cbcf]/85 to-[#d5e6e8]/70", photo: "extras", alt: "Bottles chilling in ice" },
  { match: /nicotine|pouch|snus/, tint: "from-[#7f9bb8] via-[#a8bccf]/85 to-[#d5dfe8]/70", photo: "nicotine-pouches", alt: "Nicotine pouch tins" },
  { match: /vape/, tint: "from-[#8f8fb8] via-[#b0b0cf]/85 to-[#dadae8]/70", photo: "vapes", alt: "A vape device", position: "center 75%" },
  { match: /smoke|cig/, tint: "from-[#9a8a7a] via-[#bdb0a2]/85 to-[#e0d8cf]/70", photo: "smokes", alt: "Cigarettes" },
];
const fallback: Omit<Look, "match" | "photo" | "alt"> = { tint: "from-[#b9a7c9] via-[#cdc0d9]/85 to-[#e5ddec]/70" };

const photoCredits = credits as Record<string, { author: string; license: string }>;
const creditFor = (src: string) => (photoCredits[src] ? `Photo: ${photoCredits[src].author}, ${photoCredits[src].license}` : "");

/** Picture tiles for the home page, one per category, in the same order as the category bar. */
export function CategoryTiles({ categories }: { categories: CatalogCategory[] }) {
  if (categories.length === 0) return null;
  return (
    <section aria-label="Shop by category" className="mt-10">
      <h2 className="text-[26px] font-extrabold uppercase leading-none tracking-[-0.01em] sm:text-[32px]">Shop by category</h2>
      <span aria-hidden className="mt-3 block h-[4px] w-[80px] rounded-full bg-flame" />
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {categories.map((c) => {
          const look = looks.find((l) => l.match.test(c.slug));
          const { tint } = look ?? fallback;
          const photo = c.image || (look ? `/categories/${look.photo}.webp` : "");
          return (
            <li key={c.slug}>
              <Link
                href={`/${c.slug}`}
                className="group relative block aspect-[4/3] overflow-hidden sm:aspect-[17/8] rounded-[22px] border border-white/70 shadow-[0_14px_30px_-14px_rgb(30_50_70/0.35),inset_0_1px_0_rgb(255_255_255/0.7)]"
              >
                <span aria-hidden className={`absolute inset-0 bg-gradient-to-br ${tint}`} />
                {photo && <TilePhoto src={photo} alt={c.image ? c.name : (look?.alt ?? c.name)} credit={creditFor(photo)} position={look?.position ?? "center"} />}
                {/* Light frosted sheen on the left and a dark shade along the bottom so the white name stays readable on any photo. */}
                <span aria-hidden className="absolute inset-0 bg-gradient-to-r from-white/15 via-white/0 to-transparent" />
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-black/0" />
                <span className="absolute bottom-3 left-4 text-[17px] font-extrabold uppercase leading-none text-white [text-shadow:0_2px_10px_rgb(0_0_0/0.45)] sm:bottom-5 sm:left-6 sm:text-[28px]">
                  {c.name}
                </span>
                <span
                  aria-hidden
                  className="absolute bottom-2.5 right-3 grid size-[32px] place-items-center rounded-full border border-white/50 bg-white/25 text-white backdrop-blur-md transition-colors group-hover:bg-flame sm:bottom-4 sm:right-4 sm:size-[46px]"
                >
                  <ChevronRight className="size-[18px] sm:size-[24px]" strokeWidth={2.4} />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
