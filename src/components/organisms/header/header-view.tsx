import { ChevronDown, Menu } from "lucide-react";
import { headerMessages } from "./messages";
import type { HeaderViewProps } from "./properties";

export function HeaderView({ breadcrumbs, user, onMenu }: HeaderViewProps) {
  return (
    <header className="header">
      <button className="mobile-menu" aria-label={headerMessages.openNavigation} onClick={onMenu}>
        <Menu size={21} />
      </button>
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        {breadcrumbs.map((item, index) => (
          <span key={item}>
            {index > 0 && <b aria-hidden="true">/</b>}
            <strong aria-current={index === breadcrumbs.length - 1 ? "page" : undefined}>
              {item}
            </strong>
          </span>
        ))}
      </nav>
      <button className="profile" aria-label={`User menu for ${user.name}`}>
        <div className="avatar">{user.initials}</div>
        <div>
          <strong>{user.name}</strong>
          <small>{user.role}</small>
        </div>
        <ChevronDown size={16} />
      </button>
    </header>
  );
}
