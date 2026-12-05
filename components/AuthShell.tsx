export default function AuthShell({ titulo, subtitulo, children }: { titulo: string; subtitulo: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-5xl gap-6 px-4 py-10 md:grid-cols-2 md:py-14">
      <div className="fondo-aurora relative hidden overflow-hidden rounded-[32px] p-8 text-white md:flex md:flex-col md:justify-between">
        <div className="fondo-urna absolute inset-0" aria-hidden />
        <div className="relative">
          <span className="chip bg-white/10 text-white/80 ring-1 ring-white/15">Centro de Estudiantes TECSUP</span>
          <h2 className="mt-5 text-4xl font-bold leading-tight tracking-tight">Tu voto es secreto.<br /><span className="texto-degradado">Tu voz cuenta.</span></h2>
        </div>
        <ul className="relative space-y-3 text-sm">
          {[['🔒', 'El sistema sabe que votaste, nunca por quién.'], ['☝️', 'Un estudiante, un voto: el servidor bloquea el doble voto.'], ['🧾', 'Recibes una constancia para verificar tu voto.']].map(([i, t]) => (
            <li key={t} className="vidrio flex items-center gap-3 rounded-2xl px-4 py-3 text-white/80"><span className="text-lg" aria-hidden>{i}</span>{t}</li>
          ))}
        </ul>
      </div>
      <div className="tarjeta entrar p-6 sm:p-10">
        <h1 className="text-3xl font-bold tracking-tight text-tinta">{titulo}</h1>
        <p className="mb-8 mt-1.5 text-slate-500">{subtitulo}</p>
        {children}
      </div>
    </div>
  );
}
