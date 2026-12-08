// The order follows the Polish masthead. Each route remains a separate entrance.
export const wing = [
  {
    path: "/bizuteria-historyczna",
    image: "history",
    number: "IV",
    room: "Galeria art déco",
    target: "historia",
    action: "Poznaj epoki",
  },
  {
    path: "/aukcje",
    image: "auctions",
    number: "V",
    room: "Sala aukcyjna",
    target: "kalendarz",
    action: "Kalendarz aukcji",
  },
  {
    path: "/sprzedaj-z-nami",
    image: "sell",
    number: "VI",
    room: "Gabinet przyjęć",
    target: "sprzedaz",
    action: "Jak sprzedać",
  },
  {
    path: "/kupuj-z-nami",
    image: "buy",
    number: "VII",
    room: "Salon kolekcjonera",
    target: "zakup",
    action: "Jak kupić",
  },
  {
    path: "/ekspertyza",
    image: "expertise",
    number: "VIII",
    room: "Pracownia gemmologiczna",
    target: "dokumentacja",
    action: "Poznaj proces",
  },
  {
    path: "/kontakt",
    image: "contact",
    number: "IX",
    room: "Recepcja",
    target: "wiadomosc",
    action: "Napisz do nas",
  },
] as const;

export type WingRoom = (typeof wing)[number];
export const roomAt = (href: string) => wing.find((item) => item.path === href);
export const roomPhoto = (image: WingRoom["image"]) => "/images/wing-" + image + ".webp";

// Perspective projection onto the two planes. The doorjamb passes the eye
// much faster than the room behind it. The same coordinates work on both routes.
export function setDistance(camera: HTMLElement, position: number) {
  const p = Math.max(0, Math.min(1, position));
  camera.style.setProperty("--pass", String(p));
  camera.style.setProperty("--lintel-z", p * 770 + "px");
  camera.style.setProperty("--exhibit-z", p * 94 + "px");
}
