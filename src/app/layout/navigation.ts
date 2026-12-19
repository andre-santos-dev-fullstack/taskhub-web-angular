import { AppIcon, ICONS } from '../shared/icons';

export interface NavItem {
  label: string;
  route: string;
  icon: AppIcon;
}

/** Itens do menu lateral, na ordem de exibição. O perfil fica no menu do usuário, na topbar. */
export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Dashboard', route: '/dashboard', icon: ICONS.dashboard },
  { label: 'Projetos', route: '/projects', icon: ICONS.projects },
  { label: 'Tarefas', route: '/tasks', icon: ICONS.tasks },
];
