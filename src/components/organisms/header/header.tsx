import { HeaderView } from "./header-view";
import type { HeaderProps } from "./properties";

export function Header(props: HeaderProps) {
  return <HeaderView {...props} />;
}
