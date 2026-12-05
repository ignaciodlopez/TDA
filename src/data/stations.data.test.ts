import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const dir = new URL('./stations/', import.meta.url);
const stations = readdirSync(dir)
  .filter((f) => f.endsWith('.json'))
  .map((f) => ({ file: f, data: JSON.parse(readFileSync(new URL(f, dir), 'utf8')) }));

describe('datos de estaciones', () => {
  it('hay estaciones cargadas y ninguna es dato de ejemplo', () => {
    expect(stations.length).toBeGreaterThan(0);
    for (const { file, data } of stations) expect(data.isDemoData, file).toBe(false);
  });

  it('el slug coincide con el nombre del archivo y los ids son únicos', () => {
    const ids = new Set<string>();
    for (const { file, data } of stations) {
      expect(`${data.slug}.json`).toBe(file);
      expect(ids.has(data.id), `id duplicado ${data.id}`).toBe(false);
      ids.add(data.id);
    }
  });

  it('el estado es uno de los permitidos', () => {
    for (const { file, data } of stations) {
      expect(['active', 'incomplete', 'inactive', 'planned', 'unknown'], file).toContain(data.status);
    }
  });

  it('cada señal tiene un canal virtual único dentro de su estación y coherente con el canal físico', () => {
    for (const { file, data } of stations) {
      const seen = new Set<string>();
      for (const s of data.signals) {
        expect(seen.has(s.virtualChannel), `${file} repite ${s.virtualChannel}`).toBe(false);
        seen.add(s.virtualChannel);
        expect(s.virtualChannel.startsWith(`${s.physicalChannel}.`), `${file} ${s.virtualChannel}`).toBe(true);
      }
    }
  });

  it('la frecuencia de cada señal es la central de su canal físico UHF', () => {
    for (const { file, data } of stations) {
      for (const s of data.signals) {
        const expected = Math.round((473.143 + 6 * (s.physicalChannel - 14)) * 1000) / 1000;
        expect(s.frequencyMhz, `${file} ${s.virtualChannel}`).toBe(expected);
      }
    }
  });

  it('las coordenadas están dentro de Argentina', () => {
    for (const { file, data } of stations) {
      const { latitude, longitude } = data.location;
      expect(latitude, file).toBeGreaterThan(-56);
      expect(latitude, file).toBeLessThan(-21);
      expect(longitude, file).toBeGreaterThan(-74);
      expect(longitude, file).toBeLessThan(-53);
    }
  });
});
