import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Destino de qualquer rota desconhecida. */
@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="container py-5 text-center">
      <p class="display-5 fw-semibold mb-2">404</p>
      <h1 class="h4">Página não encontrada</h1>
      <p class="text-body-secondary">O endereço acessado não existe.</p>
      <a class="btn btn-primary" routerLink="/">Voltar ao início</a>
    </section>
  `,
})
export class NotFoundPage {}
