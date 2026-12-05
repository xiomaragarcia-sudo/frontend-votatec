import './globals.css';
import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import Navbar from '@/components/Navbar';

const jakarta = Plus_Jakarta_Sans({ variable: '--font-jakarta', subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'VotaTec · Elecciones Centro de Estudiantes TECSUP',
  description: 'Votación electrónica segura y secreta para el Centro de Estudiantes TECSUP',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${jakarta.variable} antialiased`}>
      <body className="flex min-h-screen flex-col font-sans">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
          VotaTec · Proyecto académico — Desarrollo Web Avanzado, TECSUP · Next.js + Express + MySQL
        </footer>
      </body>
    </html>
  );
}
