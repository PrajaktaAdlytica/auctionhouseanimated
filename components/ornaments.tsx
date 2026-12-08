// A small drawing for each design tradition. These illustrate shape, not a specific lot.
export function EraOrnament({index}: {index: number}) {
  return (
    <svg
      viewBox="0 0 142 88"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.15"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="era-ornament"
      aria-hidden="true"
    >
      {index === 0 && (
        <>
          {[0, 1].map((side) => (
            <g key={side} transform={side ? "translate(142 0) scale(-1 1)" : undefined}>
              <path d="M66 40C52 9 7 7 16 32c5 14 25 4 14-5-4-3-8 2-4 4M66 42C43 22 23 39 33 53c9 12 27 1 18-7-4-4-10 0-7 4M19 36C22 67 57 70 70 58M66 37Q40 3 24 14" />
              <path d="M13 35q-12 10-1 18 9-9 1-18ZM38 64q-5 7 1 11 5-5-1-11ZM53 16Q48 8 54 6q5 4-1 10Z" />
              <circle cx="60" cy="48" r="2.1" />
              <circle cx="47" cy="25" r="2" />
            </g>
          ))}
          <path d="M71 19l6 12-6 11-6-11zM71 57c1 8 16 18 0 25-16-7-1-17 0-25Z" />
          <circle cx="71" cy="48" r="7.7" />
          <circle cx="71" cy="48" r="4.3" />
        </>
      )}
      {index === 1 && (
        <>
          {[0, 1].map((side) => (
            <g key={side} transform={side ? "translate(142 0) scale(-1 1)" : undefined}>
              <path d="M71 75C68 46 37 21 13 35c23-1 19 27 43 22-3-11-10-16-21-20M71 67C62 39 64 16 33 9c15 14 0 25 26 32M29 35c9 5 7 16 21 19M43 20c8 6 5 12 15 17" />
              <path d="M19 46c-11 19 19 39 36 23 9-9-3-13-9-5-6 9 9 16 25 14M24 48C22 64 38 70 44 65 37 65 34 52 24 48Z" />
              <circle cx="26" cy="23" r="2.7" />
            </g>
          ))}
          <path d="M71 6Q54 24 71 44 88 24 71 6ZM71 12v25" />
        </>
      )}
      {index === 2 && (
        <>
          <path d="M71 6 49 15l-12 9-18 5-9 13 12 15 16 3 10 9 23 11 23-11 10-9 16-3 12-15-9-13-18-5-12-9Z" />
          <path d="M71 12 53 19 41 31l-16 3-7 8 9 10 14 2 11 10 19 10 19-10 11-10 14-2 9-10-7-8-16-3-12-12Z" />
          <path d="M71 6v23m-20-14 12 18M37 24l20 13-38-8m-9 13h44m-32 15 35-9-19 12m10 9 15-17m8 28V56m23 13L79 52m25 8L85 48l35 9m12-15H88m35-13-38 8 20-13M93 15 79 33" />
          <path d="M63 28h16l9 9v11l-9 9H63l-9-9V37zM65 33h12l6 6v7l-6 6H65l-6-6v-7zM71 33l7 9-7 10-7-10z" />
        </>
      )}
    </svg>
  );
}
