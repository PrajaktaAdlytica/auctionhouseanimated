// Custom linework on a shared 24-unit grid. Polish link text names each action.
const marks = {
  house: "M2 9 12 3l10 6H2Zm2 2h16M6 11v8m4-8v8m4-8v8m4-8v8M4 19h16M2 21h20",
  stone: "M6.1 4.4h11.8L22 10 12 21 2 10zM2 10h20M6.1 4.4 9 10l3 11 3-11 2.9-5.6M9 10l3-5.6 3 5.6",
  pendant: "M2.5 3.2c.7 6 4.6 10.2 9.5 10.2S20.8 9.2 21.5 3.2M6 3c.4 4.5 2.5 7.4 6 7.4s5.6-2.9 6-7.4M12 13.4v1.1m0 0c-1.4 1.8-2.6 3.1-2.6 4.4a2.6 2.6 0 0 0 5.2 0c0-1.3-1.2-2.6-2.6-4.4ZM8 12.6l-.6 1.8m8.6-1.8.6 1.8",
  deco: "M12 2.4 16.5 6 21 7.4v7.4L12 21.6 3 14.8V7.4L7.5 6 12 2.4ZM12 6.5l3.4 5.2L12 17l-3.4-5.3L12 6.5ZM7.5 6l-1.6 6.7L12 21.6l6.1-8.9L16.5 6M3 7.4l2.9 5.3h2.7m6.8 0h2.7L21 7.4",
  gavel: "M3 9 9.7 2.3l1.9 1.9-6.7 6.7L3 9Zm5.6 5.6 6.7-6.7 1.9 1.9-6.7 6.7-1.9-1.9ZM6 9.8l3.8 3.7m.7-8.2 3.7 3.8m-.9 4.5 7.2 7.1a1.4 1.4 0 0 0 2-2l-7.2-7M2.3 21h10.8M4 21v-2.4h7.4V21",
  case: "M5.5 11 3 5.5A1.1 1.1 0 0 1 4 4h16a1.1 1.1 0 0 1 1 1.5L18.5 11M5.5 11 2 14.5V20h20v-5.5L18.5 11M2 14.5h20M10 14.5v2.3h4v-2.3M5.5 11h3m7 0h3M9 11l1.6-2h2.8l1.6 2-3 3.5L9 11Z",
  paddle: "M5 9a7 7 0 1 1 14 0A7 7 0 0 1 5 9Zm5.7 7v4.5a1.3 1.3 0 1 0 2.6 0V16M9.1 8.9 12 5.8l2.9 3.1L12 12z",
  loupe: "M2.3 9.5a7.2 7.2 0 1 1 14.4 0 7.2 7.2 0 1 1-14.4 0Zm11.4 5.9 6 6a1.2 1.2 0 0 0 1.7-1.7l-6-6m-9.6-4a3.9 3.9 0 0 1 3.9-3.9",
  mail: "M2.4 5.3h19.2v13.4H2.4V5.3Zm0 0 9.6 8 9.6-8M2.4 18.7l7-7.4m12.2 7.4-7-7.4",
  calendar: "M3.2 5h17.6v16H3.2zM7.4 2.6V7m9.2-4.4V7M3.2 9.8h17.6M12 12.3l2.7 3.1-2.7 3.1-2.7-3.1z",
  privacy: "M12 2.6c2 1.6 5.1 2.8 8 3.2v5.1c0 5.1-3 8.5-8 10.8-5-2.3-8-5.7-8-10.8V5.8c2.9-.4 6-1.6 8-3.2ZM8.5 12l2.3 2.3 4.8-5",
  terms: "M5 2.6h9.3L19 7.4v14H5zM14.3 2.6v4.8H19M8.5 11H15m-6.5 3.4H15m-6.5 3.4H13",
  external: "M13 4h7v7m0-7L8.7 15.3M9.5 5H4v15h15v-5.5",
  up: "M12 21V3m-7 7 7-7 7 7",
  check: "m4 12 5 5L20 6",
  home: "M2 11 12 2l10 9M5 9v12h14V9m-9 12v-8h4v8",
};

export type Mark = keyof typeof marks;
const routes: Record<string, Mark> = {
  "/":"home", "/o-nas":"house", "/kamienie-szlachetne":"stone",
  "/high-jewellery":"pendant", "/bizuteria-historyczna":"deco",
  "/aukcje":"gavel", "/sprzedaj-z-nami":"case", "/kupuj-z-nami":"paddle",
  "/ekspertyza":"loupe", "/kontakt":"mail",
};

export function actionMark(href: string): Mark {
  if (href === "/aukcje") return "calendar";
  return routes[href.split("?")[0]];
}

export function HouseIcon({name}: {name: Mark}) {
  return <svg aria-hidden="true" focusable="false" className={"house-icon mark-" + name}
    width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
    <path d={marks[name]}/>
  </svg>;
}

export function RouteIcon({href}: {href: string}) {
  return <HouseIcon name={routes[href]}/>;
}
