import { describe, expect, it } from 'vitest';
import { brand, platformForPath } from '../src/config/brand';

describe('identidad por ruta', () => {
  it.each([
    ['/', '#2563eb'],
    ['/gente/seccion/eventos', '#2563eb'],
    ['/fotogenicos', '#a63581'],
    ['/COPUCHA/', '#7752d6'],
    ['/alo', '#12816d'],
    ['/explora', '#2563eb'],
  ])('resuelve %s con su color de marca', (path, color) => {
    expect(platformForPath(path)?.color).toBe(color);
  });

  it('mantiene el color corporativo en las pantallas transversales', () => {
    expect(platformForPath('/configuracion')?.color ?? brand.blue).toBe(
      brand.blue,
    );
  });
});
