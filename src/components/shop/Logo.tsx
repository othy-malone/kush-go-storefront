import Link from "next/link";

/** Wordmark: dark KUSH, burgundy GO, with a space between. */
export function Logo({ className = "text-[34px]" }: { className?: string }) {
  return (
    <Link href="/" aria-label="KUSH GO home" className={`font-display uppercase leading-none tracking-tight ${className}`}>
      <span className="text-ink">Kush</span>
      <span className="text-flame"> Go</span>
    </Link>
  );
}
