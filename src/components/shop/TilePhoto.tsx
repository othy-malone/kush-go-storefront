"use client";

import { useEffect, useRef, useState } from "react";

/** Category tile photo. Hides itself if the file fails to load, so the tinted glass behind it shows instead. */
export function TilePhoto({ src, alt, credit, position }: { src: string; alt: string; credit: string; position: string }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  // An image can fail before hydration attaches onError; catch that case on mount.
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0) setFailed(true);
  }, []);
  if (failed) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={src}
      alt={alt}
      title={credit || undefined}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      style={{ objectPosition: position }}
      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
    />
  );
}
