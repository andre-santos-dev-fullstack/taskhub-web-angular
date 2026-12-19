import { Routes } from '@angular/router';
import { unsavedChangesGuard } from '../../core/guards/unsaved-changes.guard';
import { ProfilePage } from './profile-page';

export const PROFILE_ROUTES: Routes = [
  {
    path: '',
    title: 'Meu perfil',
    component: ProfilePage,
    canDeactivate: [unsavedChangesGuard],
  },
];
