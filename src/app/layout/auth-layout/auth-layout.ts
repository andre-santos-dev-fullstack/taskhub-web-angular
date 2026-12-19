import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BrandLogo } from '../../shared/components/brand-logo/brand-logo';

/** Casca das telas públicas (login, cadastro): painel da marca + coluna do formulário. */
@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet, BrandLogo],
  templateUrl: './auth-layout.html',
  styleUrl: './auth-layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthLayout {
  protected readonly highlights = [
    'Projetos organizados, com arquivamento sem perder o histórico',
    'Tarefas com prioridade, prazo e urgência calculada',
    'Fluxo de status claro: a fazer, em andamento, concluída',
  ];
}
