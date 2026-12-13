export interface HeaderUser {
  name: string;
  role: string;
  initials: string;
}

export interface HeaderProps {
  breadcrumbs: string[];
  user: HeaderUser;
  onMenu: () => void;
}

export interface HeaderViewProps extends HeaderProps {}
