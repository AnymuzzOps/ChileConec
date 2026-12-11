import { describe, expect, it } from 'vitest';
import { photoView, photoViews } from '../src/apps/fotogenicos/views';
import { platforms } from '../src/config/brand';

describe('Fotogénicos', () => {
  it('abre la galería si el enlace no indica una vista válida', () => {
    expect(photoView(null)).toBe('grid');
    expect(photoView('desconocida')).toBe('grid');
  });

  it.each(photoViews)('conserva la vista %s del enlace', (view) => {
    expect(photoView(view)).toBe(view);
  });
});

describe('familia de símbolos', () => {
  it('asigna un símbolo propio a cada aplicación', () => {
    const symbols = Object.values(platforms).map(({ symbol }) => symbol);
    expect(new Set(symbols).size).toBe(symbols.length);
    expect(symbols).toEqual(Object.keys(platforms));
  });
});
