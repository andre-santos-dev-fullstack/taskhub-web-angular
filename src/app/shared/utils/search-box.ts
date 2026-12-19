import { DestroyRef, Signal, WritableSignal, inject, linkedSignal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, debounceTime, filter } from 'rxjs';

const SEARCH_DEBOUNCE_MS = 350;

export interface SearchBox {
  /** Texto da caixa de busca, para o `[value]` do input. */
  readonly text: Signal<string>;
  /** Cada tecla: atualiza a caixa na hora e a URL depois de uma pausa. */
  input(term: string): void;
  /** Esvazia a caixa e descarta uma busca ainda à espera da pausa. */
  clear(): void;
}

/**
 * Caixa de busca ligada a um parâmetro da URL (`?search=`), com espera de 350 ms sem digitação.
 *
 * - O texto acompanha a URL ("voltar" do navegador), mas não apaga o espaço que o usuário acabou
 *   de digitar: com "site " na caixa e `search=site` na URL, a caixa continua "site ".
 * - Só grava na URL quando o termo realmente difere do que ela já tem. Comparar com a URL atual,
 *   e não com a última busca enviada, mantém tudo coerente depois de "Limpar filtros" ou do voltar.
 *
 * Chame num contexto de injeção (construtor ou inicializador de campo).
 *
 * @param urlSearch valor atual de `?search=` (input de rota)
 * @param commit grava o novo termo na URL; `null` remove o parâmetro
 */
export function searchBox(
  urlSearch: Signal<string | undefined>,
  commit: (term: string | null) => void,
): SearchBox {
  const text: WritableSignal<string> = linkedSignal<string, string>({
    source: () => urlSearch() ?? '',
    computation: (fromUrl, previous) =>
      previous !== undefined && previous.value.trim() === fromUrl ? previous.value : fromUrl,
  });
  const changes = new Subject<string>();

  changes
    .pipe(
      debounceTime(SEARCH_DEBOUNCE_MS),
      filter((term) => term.trim() !== (urlSearch() ?? '')),
      takeUntilDestroyed(inject(DestroyRef)),
    )
    .subscribe((term) => commit(term.trim() || null));

  return {
    text: text.asReadonly(),
    input(term) {
      text.set(term);
      changes.next(term);
    },
    clear() {
      text.set('');
      changes.next(''); // substitui a busca pendente; a URL é limpa por quem chamou
    },
  };
}
