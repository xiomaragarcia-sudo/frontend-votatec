import './globals.css';
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import Navbar from '@/components/Navbar';

const geist = Geist({ variable: '--font-geist', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'VotaTec · Elecciones Centro de Estudiantes TECSUP',
  description: 'Votación electrónica segura y secreta para el Centro de Estudiantes TECSUP',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${geist.variable} ${geistMono.variable} antialiased`}>
      <body className="flex min-h-screen flex-col font-sans">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="mt-10 border-t border-slate-900/5 py-6 text-center text-xs text-slate-500">
          <span className="font-semibold text-slate-700">VotaTec</span> · Proyecto académico — Desarrollo Web Avanzado, TECSUP · Next.js · Express · MySQL
        </footer>
      </body>
    </html>
  );
}
