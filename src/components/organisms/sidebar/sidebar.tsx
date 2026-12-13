import { SidebarView } from "./sidebar-view";
import type { SidebarProps } from "./properties";

export function Sidebar(props: SidebarProps) {
  return <SidebarView {...props} />;
}
