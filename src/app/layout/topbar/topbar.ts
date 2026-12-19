import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { ICONS } from '../../shared/icons';
import { Breadcrumb } from '../../shared/components/breadcrumb/breadcrumb';

/**
 * Barra superior: botão do menu (abaixo de `lg`), trilha de navegação e acesso ao perfil.
 * Na Etapa 2 o atalho do perfil dá lugar ao menu do usuário autenticado, com "Sair".
 */
@Component({
  selector: 'app-topbar',
  imports: [RouterLink, LucideDynamicIcon, Breadcrumb],
  templateUrl: './topbar.html',
  styleUrl: './topbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Topbar {
  readonly menuOpen = input(false);
  readonly menuToggled = output<void>();

  protected readonly icons = ICONS;
}
