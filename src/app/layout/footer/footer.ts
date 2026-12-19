import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span>© {{ year }} TaskHub</span>
    <span class="separator" aria-hidden="true">·</span>
    <span>Angular + Spring Boot</span>
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: var(--th-space-2);
      padding: var(--th-space-5) var(--th-space-4);
      color: var(--th-color-text-muted);
      font-size: var(--th-font-size-xs);
    }
  `,
})
export class Footer {
  protected readonly year = new Date().getFullYear();
}
