import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SearchBox, searchBox } from './search-box';

describe('searchBox', () => {
  /** Simula a URL: `commit` grava em `url`, como a navegação faria. */
  let url: ReturnType<typeof signal<string | undefined>>;
  let commits: (string | null)[];
  let box: SearchBox;

  beforeEach(() => {
    vi.useFakeTimers();
    url = signal<string | undefined>(undefined);
    commits = [];
    box = TestBed.runInInjectionContext(() =>
      searchBox(url, (term) => {
        commits.push(term);
        url.set(term ?? undefined);
      }),
    );
  });

  afterEach(() => vi.useRealTimers());

  it('grava na URL só depois da pausa, com o termo aparado', () => {
    box.input('site ');
    vi.advanceTimersByTime(349);
    expect(commits).toEqual([]);

    vi.advanceTimersByTime(1);
    expect(commits).toEqual(['site']);
  });

  it('não apaga o espaço que o usuário acabou de digitar', () => {
    box.input('site ');
    vi.advanceTimersByTime(350);

    expect(url()).toBe('site');
    expect(box.text()).toBe('site ');
  });

  it('acompanha a URL quando ela muda por fora (voltar do navegador)', () => {
    url.set('app');

    expect(box.text()).toBe('app');
  });

  it('"Limpar filtros" descarta a busca ainda à espera da pausa', () => {
    box.input('abc');
    box.clear();
    url.set(undefined); // quem chamou limpou a URL
    vi.advanceTimersByTime(350);

    expect(commits).toEqual([]);
    expect(box.text()).toBe('');
  });

  it('depois de limpar, buscar o mesmo termo de novo volta a filtrar', () => {
    box.input('site');
    vi.advanceTimersByTime(350);
    box.clear();
    url.set(undefined);

    box.input('site');
    vi.advanceTimersByTime(350);

    expect(commits).toEqual(['site', 'site']);
  });
});
