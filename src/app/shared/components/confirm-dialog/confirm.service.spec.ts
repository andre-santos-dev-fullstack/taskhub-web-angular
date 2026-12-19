import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { ConfirmService } from './confirm.service';

describe('ConfirmService', () => {
  let service: ConfirmService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: '**', children: [] }])] });
    service = TestBed.inject(ConfirmService);
  });

  it('resolve com a resposta do usuário e aplica os textos padrão', async () => {
    const answer = service.ask({ heading: 'Excluir?', message: 'Não dá para desfazer.' });

    expect(service.pending()).toMatchObject({
      heading: 'Excluir?',
      confirmLabel: 'Confirmar',
      cancelLabel: 'Cancelar',
      tone: 'primary',
    });

    service.answer(true);

    await expect(answer).resolves.toBe(true);
    expect(service.pending()).toBeNull();
  });

  it('um pedido novo encerra o anterior como não confirmado', async () => {
    const first = service.ask({ heading: 'A', message: 'a' });
    const second = service.ask({ heading: 'B', message: 'b' });

    await expect(first).resolves.toBe(false);
    service.answer(true);
    await expect(second).resolves.toBe(true);
  });

  it('trocar de tela responde "não" à pergunta aberta: ela era sobre a tela anterior', async () => {
    const answer = service.ask({ heading: 'Excluir tarefa?', message: 'x' });

    await TestBed.inject(Router).navigateByUrl('/outra-tela');

    await expect(answer).resolves.toBe(false);
    expect(service.pending()).toBeNull();
  });
});
