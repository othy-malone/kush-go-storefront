import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-[60dvh] max-w-[640px] place-items-center px-4 text-center">
      <div>
        <p className="font-display text-[64px] uppercase leading-none text-flame">404</p>
        <h1 className="mt-4 text-[22px] font-semibold">This page isn&apos;t on the menu.</h1>
        <Link href="/" className="mt-8 inline-flex h-[50px] items-center bg-flame px-6 font-bold uppercase tracking-[0.08em] text-white hover:bg-flame-dark">
          Back to the drinks
        </Link>
      </div>
    </main>
  );
}
