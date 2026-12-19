import { pageItems } from './pagination';

describe('pageItems', () => {
  it('mostra todas as páginas quando são poucas', () => {
    expect(pageItems(1, 1)).toEqual([1]);
    expect(pageItems(2, 4)).toEqual([1, 2, 3, 4]);
  });

  it('resume com reticências longe da página atual', () => {
    expect(pageItems(6, 12)).toEqual([1, 'gap', 5, 6, 7, 'gap', 12]);
    expect(pageItems(1, 12)).toEqual([1, 2, 'gap', 12]);
    expect(pageItems(12, 12)).toEqual([1, 'gap', 11, 12]);
  });

  it('troca reticências de uma página só pelo próprio número', () => {
    // Entre 1 e 3 falta só a 2: mostrar "…" no lugar dela não economiza nada.
    expect(pageItems(4, 8)).toEqual([1, 2, 3, 4, 5, 'gap', 8]);
  });
});
