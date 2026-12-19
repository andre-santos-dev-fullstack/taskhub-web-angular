import { ResourceRef, Signal, linkedSignal } from '@angular/core';

/**
 * Último valor carregado por um resource, mantido enquanto o próximo carrega.
 *
 * Quando os parâmetros mudam (outra página, outro filtro), o `rxResource` zera o `value()` até a
 * resposta chegar. Com isto a lista continua na tela, esmaecida (`isLoading()`), em vez de piscar
 * para "Carregando…". Em erro, devolve `undefined`: a tela mostra o erro, não dados velhos.
 */
export function keepLastValue<T>(resource: ResourceRef<T | undefined>): Signal<T | undefined> {
  return linkedSignal<{ value: T | undefined; failed: boolean }, T | undefined>({
    source: () => ({
      value: resource.hasValue() ? resource.value() : undefined,
      failed: resource.error() !== undefined,
    }),
    computation: ({ value, failed }, previous) => value ?? (failed ? undefined : previous?.value),
  });
}
