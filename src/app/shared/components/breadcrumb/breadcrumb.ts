import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

export interface Crumb {
  label: string;
  url: string;
}

/**
 * Trilha de navegação derivada da rota ativa: cada rota com `title` vira um nível. Assim a
 * trilha não precisa ser mantida à parte da configuração de rotas.
 */
export function buildCrumbs(root: ActivatedRouteSnapshot): Crumb[] {
  const crumbs: Crumb[] = [];
  const segments: string[] = [];

  for (let route: ActivatedRouteSnapshot | null = root; route; route = route.firstChild) {
    segments.push(...route.url.map((segment) => segment.path));
    const label = route.title;

    if (label && crumbs.at(-1)?.label !== label) {
      crumbs.push({ label, url: '/' + segments.join('/') });
    }
  }
  return crumbs;
}

@Component({
  selector: 'app-breadcrumb',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav aria-label="Você está em">
      <ol class="breadcrumb">
        @for (crumb of crumbs(); track crumb.url; let last = $last) {
          @if (last) {
            <li class="breadcrumb-item active" aria-current="page">{{ crumb.label }}</li>
          } @else {
            <li class="breadcrumb-item">
              <a [routerLink]="crumb.url">{{ crumb.label }}</a>
            </li>
          }
        }
      </ol>
    </nav>
  `,
  styles: `
    .breadcrumb {
      flex-wrap: nowrap;
      font-size: var(--th-font-size-sm);
      white-space: nowrap;
    }

    .breadcrumb-item.active {
      overflow: hidden;
      text-overflow: ellipsis;
    }
  `,
})
export class Breadcrumb {
  private readonly router = inject(Router);

  protected readonly crumbs = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(() => buildCrumbs(this.router.routerState.snapshot.root)),
    ),
    { requireSync: true },
  );
}
