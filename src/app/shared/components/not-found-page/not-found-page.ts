import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ICONS } from '../../icons';
import { BrandLogo } from '../brand-logo/brand-logo';
import { EmptyState } from '../empty-state/empty-state';

/** Destino de qualquer rota desconhecida. Fica fora dos layouts: vale para logado ou não. */
@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, BrandLogo, EmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="wrapper">
      <app-brand-logo />
      <app-empty-state
        [icon]="icon"
        heading="Página não encontrada"
        message="O endereço acessado não existe ou foi removido."
      >
        <a class="btn btn-primary" routerLink="/">Voltar ao início</a>
      </app-empty-state>
    </main>
  `,
  styles: `
    .wrapper {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      padding: var(--th-space-5) var(--th-space-4);
    }
  `,
})
export class NotFoundPage {
  protected readonly icon = ICONS.notFound;
}
