// Genera src/assets/mapa-base.json (contornos de Natural Earth) para el mapa sin conexión.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';

const atlas = JSON.parse(readFileSync(createRequire(import.meta.url).resolve('world-atlas/countries-50m.json'), 'utf8'));
const PAISES = ['Mexico', 'United States of America', 'Guatemala', 'Belize', 'Honduras', 'El Salvador', 'Nicaragua', 'Cuba'];
const [OESTE, SUR, ESTE, NORTE] = [-125, 11, -76, 42];
const cerca = (anillo) => anillo.some(([x, y]) => x > OESTE && x < ESTE && y > SUR && y < NORTE);

const features = feature(atlas, atlas.objects.countries).features
  .filter((f) => PAISES.includes(f.properties.name))
  .map((f) => {
    const poligonos = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    return {
      type: 'Feature',
      properties: { nombre: f.properties.name },
      geometry: {
        type: 'MultiPolygon',
        coordinates: poligonos.filter((p) => cerca(p[0])).map((p) => p.map((a) => a.map(([x, y]) => [+x.toFixed(2), +y.toFixed(2)]))),
      },
    };
  });
writeFileSync(new URL('../src/assets/mapa-base.json', import.meta.url), JSON.stringify({ type: 'FeatureCollection', features }));
