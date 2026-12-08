"use client";

import {useEffect, useRef, useState} from "react";
import RoomLink from "./room-link";
import {RouteIcon} from "@/components/house-icon";
import {usePathname} from "next/navigation";

type Entry = {label: string; href: string};

const services = new Set(["/aukcje", "/sprzedaj-z-nami", "/kupuj-z-nami", "/ekspertyza"]);
const collections = new Set(["/kamienie-szlachetne", "/high-jewellery", "/bizuteria-historyczna"]);

export default function Navigation({items}: {items: Entry[]}) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = panel.current!;
    const desktop = matchMedia("(min-width: 1024px)");
    const close = () => dialog.close();
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);

  const sections = [
    {label: "Aukcje i usługi", items: items.filter((item) => services.has(item.href))},
    {label: "Specjalizacje", items: items.filter((item) => collections.has(item.href))},
    {
      label: "Dom aukcyjny",
      items: [
        {label: "Strona główna", href: "/"},
        ...items.filter((item) => !services.has(item.href) && !collections.has(item.href)),
      ],
    },
  ];

  function links(entries: Entry[]) {
    return entries.map(({href, label}) => (
      <RoomLink
        key={href}
        href={href}
        aria-current={href === path ? "page" : undefined}
        onClick={() => panel.current?.close()}
      >
        <RouteIcon href={href} />
        <span className="nav-label">{label}</span>
      </RoomLink>
    ));
  }
  return (
    <>
      <nav aria-label="Nawigacja główna" className="desktop-nav">
        {links(items)}
      </nav>
      <noscript>
        <style>{".header button.menu-toggle{display:none}"}</style>
        <details className="static-menu">
          <summary className="menu-toggle" aria-label="Menu">
            <span className="menu-icon" aria-hidden="true" />
          </summary>
          <nav aria-label="Nawigacja mobilna">
            {items.map((item) => (
              <a href={item.href} key={item.href}>
                {item.label}
              </a>
            ))}
          </nav>
        </details>
      </noscript>
      <button
        type="button"
        className="menu-toggle"
        aria-controls="menu"
        aria-expanded={open}
        aria-label="Otwórz menu"
        onClick={() => {
          panel.current?.showModal();
          setOpen(true);
        }}
      >
        <span className="menu-icon" aria-hidden="true" />
      </button>
      <dialog
        id="menu"
        ref={panel}
        aria-label="Menu"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) panel.current?.close();
        }}
      >
        <div className="menu-inner">
          <div className="menu-top">
            <span className="menu-label">Menu</span>
            <button type="button" aria-label="Zamknij menu" onClick={() => panel.current?.close()}>
              <span className="close-icon" aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Nawigacja mobilna">
            {sections.map((section) => (
              <div className="menu-group" key={section.label}>
                <h2 className="eyebrow">{section.label}</h2>
                {links(section.items)}
              </div>
            ))}
          </nav>
        </div>
      </dialog>
    </>
  );
}
