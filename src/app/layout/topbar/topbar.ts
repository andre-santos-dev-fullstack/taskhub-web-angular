import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { Breadcrumb } from '../../shared/components/breadcrumb/breadcrumb';
import { ICONS } from '../../shared/icons';
import { UserMenu } from '../user-menu/user-menu';

/** Barra superior: botão do menu (abaixo de `lg`), trilha de navegação e menu do usuário. */
@Component({
  selector: 'app-topbar',
  imports: [LucideDynamicIcon, Breadcrumb, UserMenu],
  templateUrl: './topbar.html',
  styleUrl: './topbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Topbar {
  readonly menuOpen = input(false);
  readonly menuToggled = output<void>();

  protected readonly icons = ICONS;
}
