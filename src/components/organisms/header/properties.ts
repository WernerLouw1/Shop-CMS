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

export type HeaderViewProps = HeaderProps;
