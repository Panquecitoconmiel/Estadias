const AZUL = '#2b3a67';
const FRANJAS = [AZUL, AZUL, '#d1d5db', '#d1d5db', AZUL, AZUL];

export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" className={className} role="img" aria-label="Transportes Don Trucking" fontFamily="'Arial Black', Arial, sans-serif" fontWeight="900" fill={AZUL}>
      <text x="0" y="13" fontSize="17" textLength="160" lengthAdjust="spacingAndGlyphs">TRANSPORTES</text>
      {FRANJAS.map((color, i) => {
        const x = i * 27.4;
        const [izquierda, derecha] = i % 2 ? [80, 64] : [64, 80];
        return <path key={i} d={`M${x} 18h23v${derecha - 18}L${x} ${izquierda}z`} fill={color} />;
      })}
      <text x="0" y="141" fontSize="68" textLength="160" lengthAdjust="spacingAndGlyphs">DON</text>
      <text x="1" y="159" fontSize="16" textLength="158" lengthAdjust="spacing">TRUCKING</text>
    </svg>
  );
}
