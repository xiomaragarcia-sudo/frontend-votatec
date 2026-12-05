import Link from 'next/link';

export default function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-marca text-lg shadow-sm">🗳️</span>
      <span className={`text-lg font-extrabold tracking-tight ${claro ? 'text-white' : 'text-tinta'}`}>
        Vota<span className="text-marca">Tec</span>
      </span>
    </Link>
  );
}
