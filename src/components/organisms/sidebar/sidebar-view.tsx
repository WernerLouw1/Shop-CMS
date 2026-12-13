import { Box, MoreHorizontal, X } from "lucide-react";
import { sidebarMessages } from "./messages";
import type { SidebarViewProps } from "./properties";

export function SidebarView({
  brand,
  productName,
  items,
  activeItem,
  open,
  user,
  onClose,
  onNavigate,
}: SidebarViewProps) {
  return (
    <>
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand">
          <span>
            <Box size={23} />
          </span>
          <div>
            <strong>{brand}</strong>
            <small>{productName}</small>
          </div>
          <button onClick={onClose} aria-label={sidebarMessages.close}>
            <X size={20} />
          </button>
        </div>
        <nav aria-label={sidebarMessages.navigation}>
          <p>{sidebarMessages.workspace}</p>
          {items.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={id === activeItem ? "active" : ""}
              aria-current={id === activeItem ? "page" : undefined}
              onClick={() => onNavigate(id)}
            >
              <Icon size={19} />
              {label}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="avatar avatar-small">{user.initials}</div>
          <div>
            <strong>{user.name}</strong>
            <small>{user.role}</small>
          </div>
          <MoreHorizontal size={18} />
        </div>
      </aside>
      {open && (
        <button className="sidebar-scrim" aria-label={sidebarMessages.close} onClick={onClose} />
      )}
    </>
  );
}
