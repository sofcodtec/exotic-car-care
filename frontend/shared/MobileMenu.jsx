import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Icon from "./Icon";
import "./mobile-menu.css";

export function MenuButton({ open, onClick, dot }) {
  return (
    <button type="button" className="mm-toggle" aria-label={dot ? "Menu, new message" : "Menu"} aria-haspopup="dialog" aria-expanded={open} onClick={onClick}>
      <Icon name="menu" />{dot && <i />}
    </button>
  );
}
// The side menu for phones and tablets, used by the website and the client portal.
// items: { href, label, icon, current, badge }
export default function MobileMenu({ open, onClose, person, items, children }) {
  const box = useRef(null);
  useEffect(() => {
    if (open && !box.current.open) box.current.showModal();
    if (!open && box.current.open) box.current.close();
  }, [open]);
  useEffect(() => {
    // The normal menu bar takes over on wide screens.
    const wide = matchMedia("(min-width:1160px)"), close = () => wide.matches && onClose();
    wide.addEventListener("change", close);
    window.addEventListener("hashchange", onClose);
    return () => { wide.removeEventListener("change", close); window.removeEventListener("hashchange", onClose); };
  }, []);
  return createPortal(
    <dialog className="mm" ref={box} aria-label="Menu" onClose={onClose} onClick={(e) => { if (e.target === box.current || e.target.closest("a")) onClose(); }}>
      <div className="mm-panel">
        <div className="mm-head">
          <img src="/exotic-transparent.png" alt="Exotic Car Care" />
          <button type="button" className="mm-toggle" aria-label="Close menu" onClick={onClose}><Icon name="close" /></button>
        </div>
        {person && <a className="mm-person" href="#client/profile"><b>{person.initials}</b><span><strong>{person.name}</strong><small>{person.email}</small></span></a>}
        <nav>
          {items.map((i) => (
            <a key={i.href} href={i.href} aria-current={i.current ? "page" : undefined}>
              <Icon name={i.icon} /><span>{i.label}</span>{i.badge > 0 && <em aria-label={i.badge + " unread"}>{i.badge}</em>}
            </a>
          ))}
        </nav>
        <div className="mm-foot">{children}</div>
      </div>
    </dialog>,
    document.body,
  );
}
