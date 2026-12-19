import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { ICONS } from '../../shared/icons';
import { BrandLogo } from '../../shared/components/brand-logo/brand-logo';
import { NAV_ITEMS } from '../navigation';

/**
 * Menu lateral. Fixo a partir de `lg`; abaixo disso vira painel deslizante, aberto pela topbar.
 * O estado de aberto pertence ao layout, que também fecha o painel ao navegar.
 */
@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, LucideDynamicIcon, BrandLogo],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.is-open]': 'open()' },
})
export class Sidebar {
  readonly open = input(false);
  readonly closeRequested = output<void>();

  protected readonly items = NAV_ITEMS;
  protected readonly icons = ICONS;
}
