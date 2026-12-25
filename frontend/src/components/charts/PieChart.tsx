import type { PuntoGrafica } from '@backend/services/flotilla.service';
import { Cell, Pie, PieChart as Grafica, ResponsiveContainer, Tooltip } from 'recharts';
import { numero } from '../../utils/formato';
import { colorDe } from './paleta';

export function PieChart({ datos, formato = numero }: { datos: PuntoGrafica[]; formato?: (n: number) => string }) {
  const total = datos.reduce((s, d) => s + d.valor, 0);
  if (!total) return <p className="py-20 text-center text-sm text-gray-600">Sin datos para graficar</p>;
  const porcentaje = (valor: number) => `${Math.round((valor / total) * 100)}%`;
  return (
    <>
      <ResponsiveContainer width="100%" height={220}>
        <Grafica>
          <Pie data={datos} dataKey="valor" nameKey="nombre" outerRadius={95} stroke="#fff" strokeWidth={2} isAnimationActive={false}>
            {datos.map((d, i) => <Cell key={d.nombre} fill={colorDe(i)} />)}
          </Pie>
          <Tooltip formatter={(valor) => `${formato(Number(valor))} (${porcentaje(Number(valor))})`} />
        </Grafica>
      </ResponsiveContainer>
      <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-gray-700">
        {datos.map((d, i) => (
          <li key={d.nombre} className="flex items-center gap-1.5">
            <span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: colorDe(i) }} aria-hidden />
            {d.nombre} <strong>{porcentaje(d.valor)}</strong>
          </li>
        ))}
      </ul>
    </>
  );
}
