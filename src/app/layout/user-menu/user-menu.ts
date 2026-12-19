import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { AuthStateService } from '../../core/auth/auth-state.service';
import { AuthService } from '../../core/auth/auth.service';
import { ICONS } from '../../shared/icons';
import { initials } from '../../shared/utils/initials';

/**
 * Menu do usuário autenticado, na topbar: identificação, atalho para o perfil e "Sair".
 * Padrão disclosure (botão que mostra/esconde um painel); fecha com Esc ou clique fora.
 */
@Component({
  selector: 'app-user-menu',
  imports: [RouterLink, LucideDynamicIcon],
  templateUrl: './user-menu.html',
  styleUrl: './user-menu.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'closeOnOutsideClick($event)',
    '(document:keydown.escape)': 'close()',
  },
})
export class UserMenu {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly auth = inject(AuthService);

  protected readonly user = inject(AuthStateService).user;
  protected readonly icons = ICONS;
  protected readonly open = signal(false);

  protected readonly initials = computed(() => initials(this.user()?.name ?? ''));

  protected toggle(): void {
    this.open.update((open) => !open);
  }

  protected close(): void {
    this.open.set(false);
  }

  protected closeOnOutsideClick(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) {
      this.close();
    }
  }

  protected logout(): void {
    this.close();
    this.auth.logout();
  }
}
