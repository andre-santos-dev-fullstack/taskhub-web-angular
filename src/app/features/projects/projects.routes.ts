import { Routes } from '@angular/router';
import { unsavedChangesGuard } from '../../core/guards/unsaved-changes.guard';
import { ProjectDetailPage } from './project-detail/project-detail-page';
import { ProjectFormPage } from './project-form/project-form-page';
import { ProjectListPage } from './project-list/project-list-page';
import { PROJECT_ID_PARAM, projectResolver, projectTitleResolver } from './project.resolvers';

/**
 * Projetos. Cada nível tem `title`, e o breadcrumb é montado com eles:
 * Projetos › Site institucional › Editar.
 */
export const PROJECTS_ROUTES: Routes = [
  {
    path: '',
    title: 'Projetos',
    children: [
      { path: '', component: ProjectListPage },
      {
        path: 'new',
        title: 'Novo projeto',
        component: ProjectFormPage,
        canDeactivate: [unsavedChangesGuard],
      },
      {
        path: `:${PROJECT_ID_PARAM}`,
        title: projectTitleResolver,
        resolve: { project: projectResolver },
        // Edição salva e volta ao detalhe: o projeto precisa ser relido, não reaproveitado.
        runGuardsAndResolvers: 'always',
        children: [
          { path: '', component: ProjectDetailPage },
          {
            path: 'edit',
            title: 'Editar',
            component: ProjectFormPage,
            canDeactivate: [unsavedChangesGuard],
          },
        ],
      },
    ],
  },
];
