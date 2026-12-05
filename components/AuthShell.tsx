export default function AuthShell({ titulo, subtitulo, children }: { titulo: string; subtitulo: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 md:grid-cols-2 md:py-16">
      <div className="fondo-urna hidden flex-col justify-between rounded-3xl bg-tinta p-8 text-white md:flex">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-white/60">Centro de Estudiantes TECSUP</p>
          <h2 className="mt-3 text-3xl font-extrabold leading-tight">Tu voto es secreto.<br />Tu voz cuenta.</h2>
        </div>
        <ul className="space-y-3 text-sm text-white/80">
          <li>🔒 El sistema sabe <b>que</b> votaste, nunca <b>por quién</b>.</li>
          <li>☝️ Un estudiante, un voto: el servidor bloquea el doble voto.</li>
          <li>🧾 Recibes una constancia para verificar que tu voto fue contado.</li>
        </ul>
      </div>
      <div className="tarjeta p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold text-tinta">{titulo}</h1>
        <p className="mb-6 mt-1 text-sm text-slate-600">{subtitulo}</p>
        {children}
      </div>
    </div>
  );
}
