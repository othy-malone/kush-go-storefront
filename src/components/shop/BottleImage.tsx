/**
 * Product photo, or a plain bottle outline when no photo has been uploaded.
 * Photos are transparent cut-outs, so there is no backdrop: the drink sits directly on the card,
 * shown whole (contain, never cropped) with a soft shadow under its own outline.
 */
export function BottleImage({ src, alt, credit = "" }: { src: string; alt: string; category?: string; /** Shown as a tooltip on hover. */ credit?: string }) {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[260px] overflow-hidden rounded-[18px]">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          title={credit || undefined}
          loading="lazy"
          className="h-full w-full object-contain object-center drop-shadow-[0_10px_12px_rgb(30_40_50/0.18)]"
        />
      ) : (
        <svg viewBox="0 0 200 200" className="h-full w-full" role="img" aria-label="No photo yet">
          <path
            d="M92 26 h16 v32 c0 14 18 20 18 38 v76 q0 8 -8 8 h-36 q-8 0 -8 -8 v-76 c0 -18 18 -24 18 -38 Z"
            fill="#cfd6dc"
          />
        </svg>
      )}
    </div>
  );
}
