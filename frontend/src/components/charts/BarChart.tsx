import { Bar, BarChart as Grafica, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { numero } from '../../utils/formato';
import { colorDe } from './paleta';

interface Props<T> {
  datos: T[];
  series: Array<{ campo: Extract<keyof T, string>; nombre: string }>;
  /** Formato del valor completo, para el recuadro emergente. */
  formato?: (n: number) => string;
}

const compacto = (n: number) => (Math.abs(n) >= 10_000 ? `${numero(Math.round(n / 1000))} mil` : numero(n));

export function BarChart<T extends { nombre: string }>({ datos, series, formato = numero }: Props<T>) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <Grafica data={datos} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={2}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
        <XAxis dataKey="nombre" tick={{ fontSize: 12, fill: '#4b5563' }} tickLine={false} axisLine={{ stroke: '#9ca3af' }} />
        <YAxis allowDecimals={false} tickFormatter={compacto} width={58} tick={{ fontSize: 12, fill: '#4b5563' }} tickLine={false} axisLine={false} />
        <Tooltip formatter={(valor) => formato(Number(valor))} cursor={{ fill: '#f3f4f6' }} />
        <Legend formatter={(texto) => <span className="text-sm text-gray-700">{texto}</span>} />
        {series.map((s, i) => (
          <Bar key={s.campo} dataKey={s.campo} name={s.nombre} fill={colorDe(i)} radius={[4, 4, 0, 0]} maxBarSize={64} isAnimationActive={false} />
        ))}
      </Grafica>
    </ResponsiveContainer>
  );
}
