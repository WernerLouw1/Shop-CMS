import type { LucideIcon } from "lucide-react";

export interface SidebarItem {
  id: string;
  label: string;
  icon: LucideIcon;
}

export interface SidebarProps {
  brand: string;
  productName: string;
  items: SidebarItem[];
  activeItem: string;
  open: boolean;
  user: { name: string; role: string; initials: string };
  onClose: () => void;
  onNavigate: (id: string) => void;
}

export interface SidebarViewProps extends SidebarProps {}
