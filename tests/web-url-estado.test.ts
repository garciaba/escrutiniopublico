import { describe, expect, it } from 'vitest';

import { conParametro } from '../web/src/lib/url-estado.ts';

describe('state kept in the address', () => {
  it('adds a parameter and keeps the others', () => {
    expect(conParametro('', 'periodo', '12m')).toBe('?periodo=12m');
    expect(conParametro('?d=a,b', 'periodo', '12m')).toBe('?d=a%2Cb&periodo=12m');
  });

  it('replaces the value it already had', () => {
    expect(conParametro('?periodo=12m&metrica=3', 'metrica', '5')).toBe('?periodo=12m&metrica=5');
  });

  it('drops the parameter for the default view, down to a clean address', () => {
    expect(conParametro('?periodo=12m', 'periodo', null)).toBe('');
    expect(conParametro('?periodo=12m&metrica=3', 'periodo', null)).toBe('?metrica=3');
    expect(conParametro('', 'periodo', null)).toBe('');
  });
});
