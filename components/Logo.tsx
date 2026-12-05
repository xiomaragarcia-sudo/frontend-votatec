import Link from 'next/link';

export default function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5">
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#3a8cf0] to-[#00b894] shadow-[0_6px_20px_-6px_rgb(37_125_224/0.8)] transition group-hover:rotate-[-6deg]">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 13h16v7H4z" /><path d="M8 13V5h8v8" /><path d="m10 9 1.5 1.5L14 8" />
        </svg>
      </span>
      <span className={`text-lg font-bold tracking-tight ${claro ? 'text-white' : 'text-tinta'}`}>
        Vota<span className="text-[#5aa2f0]">Tec</span>
      </span>
    </Link>
  );
}
