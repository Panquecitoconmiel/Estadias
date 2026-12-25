/** Colores del prototipo, en orden fijo. El verde y el ámbar tienen poco contraste: por eso cada valor también va escrito en la leyenda. */
export const PALETA = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
export const colorDe = (i: number) => PALETA[i % PALETA.length] as string;
