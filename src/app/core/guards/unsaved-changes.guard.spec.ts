import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { startTestSession } from '../../../testing/auth';
import { initials } from '../../shared/utils/initials';
import { ConfirmService } from '../../shared/components/confirm-dialog/confirm.service';
import { HasUnsavedChanges, unsavedChangesGuard } from './unsaved-changes.guard';

describe('unsavedChangesGuard', () => {
  let ask: ReturnType<typeof vi.fn>;

  const run = (dirty: boolean) =>
    TestBed.runInInjectionContext(() =>
      unsavedChangesGuard(
        { hasUnsavedChanges: () => dirty } satisfies HasUnsavedChanges,
        {} as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
        {} as RouterStateSnapshot,
      ),
    );

  beforeEach(() => {
    sessionStorage.clear();
    ask = vi.fn().mockResolvedValue(false);
    TestBed.configureTestingModule({ providers: [{ provide: ConfirmService, useValue: { ask } }] });
  });

  it('sai direto quando não há alterações', () => {
    startTestSession();

    expect(run(false)).toBe(true);
    expect(ask).not.toHaveBeenCalled();
  });

  it('com alterações, só sai se o usuário confirmar o descarte', async () => {
    startTestSession();

    await expect(run(true)).resolves.toBe(false);
    expect(ask).toHaveBeenCalledWith(expect.objectContaining({ heading: 'Descartar alterações?' }));
  });

  it('sem sessão (expirou ou saiu), não prende a pessoa no formulário', () => {
    expect(run(true)).toBe(true);
    expect(ask).not.toHaveBeenCalled();
  });
});

describe('initials', () => {
  it('usa o primeiro e o último nome', () => {
    expect(initials('Ana de Souza')).toBe('AS');
    expect(initials('  ana  ')).toBe('A');
    expect(initials('')).toBe('');
  });
});
