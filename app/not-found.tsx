import Link from "next/link";

export default function NoEncontrado() {
  return (
    <main className="grid min-h-[70dvh] place-items-center px-6 text-center">
      <div>
        <h1 className="text-title-1 font-bold">No encontramos esta compra</h1>
        <p className="mt-2 text-body text-label-2">Puede que ya haya cerrado o que el código esté mal escrito.</p>
        <Link href="/hoy" className="mt-6 inline-flex min-h-11 items-center rounded-full bg-tint px-6 text-headline font-semibold text-white">
          Volver a Lo de hoy
        </Link>
      </div>
    </main>
  );
}
