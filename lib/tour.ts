export const rooms = {
  about: {stops: [0, 1, 2, 3, 4], target: "filozofia", label: "Nasza filozofia"},
  gemstones: {stops: [1, 2, 3, 4], target: "kamienie", label: "Poznaj kamienie"},
  jewellery: {stops: [3, 2, 4], target: "bizuteria", label: "Poznaj biżuterię"},
} as const;

export type Room = keyof typeof rooms;
export const stations = [
  {id: "galeria", name: "Galeria", action: "Przewiń"},
  {id: "gablota", name: "Gablota", action: "Przejdź do gabloty"},
  {id: "szafir", name: "Szafir", action: "Zobacz szafir"},
  {id: "naszyjnik", name: "Naszyjnik", action: "High Jewellery"},
  {id: "art-deco", name: "Art déco", action: "Biżuteria historyczna"},
] as const;

export const entrances: Record<string, Room> = {
  "/o-nas": "about",
  "/kamienie-szlachetne": "gemstones",
  "/high-jewellery": "jewellery",
};

// Only the active scene can offer camera travel to the masthead links.
export const passages = new WeakMap<HTMLElement, (to: Room, arrive: () => void) => boolean>();
