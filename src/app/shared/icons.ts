import { LucideIconData } from '@lucide/angular';
import {
  AlarmClock,
  ArrowRight,
  CalendarClock,
  Check,
  CheckCheck,
  ChevronDown,
  Circle,
  CircleAlert,
  CircleCheck,
  CircleX,
  Clock,
  Compass,
  Construction,
  Eye,
  EyeOff,
  FolderKanban,
  IconNode,
  Inbox,
  Info,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Menu,
  RotateCw,
  UserRound,
  X,
} from 'lucide';

/**
 * Ícones da aplicação, num lugar só. Use com `<svg [lucideIcon]="icons.menu"></svg>`
 * (`LucideDynamicIcon`).
 *
 * Por que não os componentes por ícone do `@lucide/angular` (`<svg lucideMenu>`): cada um carrega
 * uma cópia compilada do template de SVG, cerca de 4,5 kB por ícone no bundle. Com os dados do
 * pacote `lucide` (só os caminhos do SVG) e um único componente dinâmico, o template entra uma
 * vez e cada ícone custa só os seus caminhos.
 */
function icon(name: string, node: IconNode): LucideIconData {
  return { name, node };
}

export const ICONS = {
  brand: icon('check-check', CheckCheck),
  close: icon('x', X),
  menu: icon('menu', Menu),
  dashboard: icon('layout-dashboard', LayoutDashboard),
  projects: icon('folder-kanban', FolderKanban),
  tasks: icon('list-todo', ListTodo),
  profile: icon('user-round', UserRound),
  success: icon('circle-check', CircleCheck),
  error: icon('circle-x', CircleX),
  info: icon('info', Info),
  empty: icon('inbox', Inbox),
  notFound: icon('compass', Compass),
  construction: icon('construction', Construction),
  alert: icon('circle-alert', CircleAlert),
  showPassword: icon('eye', Eye),
  hidePassword: icon('eye-off', EyeOff),
  check: icon('check', Check),
  unchecked: icon('circle', Circle),
  chevronDown: icon('chevron-down', ChevronDown),
  logout: icon('log-out', LogOut),
  pending: icon('clock', Clock),
  overdue: icon('alarm-clock', AlarmClock),
  dueDate: icon('calendar-clock', CalendarClock),
  arrowRight: icon('arrow-right', ArrowRight),
  retry: icon('rotate-cw', RotateCw),
} as const;

export type AppIcon = LucideIconData;
