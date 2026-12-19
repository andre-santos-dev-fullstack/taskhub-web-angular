import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map, pairwise, startWith } from 'rxjs';
import { Footer } from '../footer/footer';
import { Sidebar } from '../sidebar/sidebar';
import { Topbar } from '../topbar/topbar';

/** Caminho sem query string nem fragmento: `/tasks?project=1` → `/tasks`. */
const pathOf = (url: string) => url.split(/[?#]/)[0];

/** Casca das telas autenticadas: sidebar, topbar, conteúdo e rodapé. */
@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, Sidebar, Topbar, Footer],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'closeSidebar()' },
})
export class MainLayout {
  private readonly injector = inject(Injector);
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');

  /** Painel lateral aberto (só tem efeito abaixo de `lg`, onde a sidebar não é fixa). */
  protected readonly sidebarOpen = signal(false);

  constructor() {
    const router = inject(Router);

    router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        map((event) => pathOf(event.urlAfterRedirects)),
        startWith(pathOf(router.url)),
        pairwise(),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe(([previous, current]) => {
        this.closeSidebar();
        // Troca de tela: o foco vai para o conteúdo, e o leitor de tela anuncia a página nova.
        // Só filtros/página na query string (ex.: digitar na busca) não mexem no foco.
        if (previous !== current) {
          afterNextRender(() => this.content().nativeElement.focus({ preventScroll: true }), {
            injector: this.injector,
          });
        }
      });
  }

  protected toggleSidebar(): void {
    this.sidebarOpen.update((open) => !open);
  }

  protected closeSidebar(): void {
    this.sidebarOpen.set(false);
  }
}
