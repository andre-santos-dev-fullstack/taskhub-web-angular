import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { Observable, catchError, finalize, map, of, share } from 'rxjs';
import { asApiError } from '../../core/http/api-error';
import { Project, Uuid } from '../../core/models';
import { ProjectService } from '../../core/services/project.service';
import { ToastService } from '../../shared/components/toast/toast.service';

export const PROJECT_ID_PARAM = 'id';

/**
 * O projeto é pedido por dois resolvers da mesma rota (dados e título), que o Angular executa
 * juntos. Esta requisição em andamento é compartilhada entre eles e descartada ao terminar:
 * uma chamada só por navegação, sem cache que possa ficar velho depois de uma edição.
 */
let inFlight: { id: Uuid; request: Observable<Project> } | null = null;

function loadProject(service: ProjectService, id: Uuid): Observable<Project> {
  if (inFlight?.id === id) {
    return inFlight.request;
  }
  const request = service.get(id).pipe(
    finalize(() => {
      if (inFlight?.request === request) {
        inFlight = null;
      }
    }),
    share(),
  );
  inFlight = { id, request };
  return request;
}

/**
 * Carrega o projeto da rota. Inexistente, excluído ou de outro usuário (404/403): avisa e volta
 * para a lista, em vez de abrir uma tela vazia.
 */
export const projectResolver: ResolveFn<Project> = (route) => {
  const router = inject(Router);
  const toast = inject(ToastService);

  return loadProject(inject(ProjectService), route.paramMap.get(PROJECT_ID_PARAM)!).pipe(
    catchError((failure: unknown) => {
      const error = asApiError(failure);
      // O detail do 404 traz o UUID ("Projeto 01a2… não encontrado"), que não diz nada a quem lê.
      toast.error(
        error.status === 404 ? 'Este projeto não existe ou foi excluído.' : error.message,
      );
      return of(new RedirectCommand(router.parseUrl('/projects')));
    }),
  );
};

/** Nome do projeto como título da aba e nível do breadcrumb. */
export const projectTitleResolver: ResolveFn<string> = (route) =>
  loadProject(inject(ProjectService), route.paramMap.get(PROJECT_ID_PARAM)!).pipe(
    map((project) => project.name),
    catchError(() => of('Projeto')),
  );
