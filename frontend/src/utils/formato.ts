const pesos = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 });
const numeros = new Intl.NumberFormat('es-MX');

export const moneda = (n: number) => pesos.format(n);
export const numero = (n: number) => numeros.format(n);

/** Las fechas llegan como "AAAA-MM-DD" o "AAAA-MM-DD HH:MM:SS" en hora local, sin zona horaria. */
const aFecha = (valor: string) => new Date(valor.length === 10 ? `${valor}T00:00:00` : valor.replace(' ', 'T'));
export const fecha = (valor: string) => aFecha(valor).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
export const fechaHora = (valor: string) =>
  aFecha(valor).toLocaleString('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
