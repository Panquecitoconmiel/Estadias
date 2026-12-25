import type { ReactNode } from 'react';

export function Tarjeta({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="tarjeta min-w-0">
      <h2 className="mb-4 font-semibold">{titulo}</h2>
      {children}
    </section>
  );
}

export function Cifra({ titulo, valor, color = '' }: { titulo: string; valor: string; color?: string }) {
  return (
    <section className="tarjeta">
      <h2 className="font-semibold">{titulo}</h2>
      <p className={`mt-2 text-center text-2xl font-bold ${color}`}>{valor}</p>
    </section>
  );
}
