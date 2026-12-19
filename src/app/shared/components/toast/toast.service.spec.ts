import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    vi.useFakeTimers();
    service = TestBed.inject(ToastService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('empilha as notificações na ordem em que chegam', () => {
    service.success('Projeto criado.');
    service.error('Falha ao salvar.');

    expect(service.toasts().map((toast) => [toast.kind, toast.message])).toEqual([
      ['success', 'Projeto criado.'],
      ['error', 'Falha ao salvar.'],
    ]);
  });

  it('remove sozinha depois do tempo de cada tipo; erro fica mais', () => {
    service.success('Salvo.');
    service.error('Erro.');

    vi.advanceTimersByTime(4000);
    expect(service.toasts().map((toast) => toast.kind)).toEqual(['error']);

    vi.advanceTimersByTime(4000);
    expect(service.toasts()).toEqual([]);
  });

  it('remove ao dispensar', () => {
    service.info('Aviso.');
    const [toast] = service.toasts();

    service.dismiss(toast!.id);

    expect(service.toasts()).toEqual([]);
  });
});
