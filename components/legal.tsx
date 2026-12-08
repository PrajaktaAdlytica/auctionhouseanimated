import Image from "next/image";
import Link from "@/components/room-link";
import documents from "@/content/legal.pl.json";

type DocumentKey = keyof typeof documents;
export function Legal({slug}: {slug: DocumentKey}) {
  const doc = documents[slug];
  const privacy = slug === "polityka-prywatnosci";
  return (
    <article className="wrap inner notice">
      <div className="archive-window" aria-hidden="true">
        <Image
          src={privacy ? "/images/wing-contact.webp" : "/images/wing-auctions.webp"}
          unoptimized
          alt=""
          width={1672}
          height={941}
        />
      </div>
      <p className="eyebrow">CARAT&amp;CO. / DOM AUKCYJNY</p>
      <h1>{doc.title}</h1>
      {doc.paragraphs.length ? (
        doc.paragraphs.map((p, i) => <p key={i}>{p}</p>)
      ) : (
        <p>
          {privacy
            ? "W wersji podglądowej formularz pozwala sprawdzić poprawność wpisanych danych. Wysyłanie wiadomości jest wyłączone. Pełna informacja o przetwarzaniu danych zostanie udostępniona przed uruchomieniem formularza."
            : "Szczegółowe zasady obowiązujące dla danego wydarzenia zostaną udostępnione wraz z informacjami o aukcji."}
        </p>
      )}
      <Link href={privacy ? "/kontakt" : "/aukcje"} className="action solid">
        {privacy ? "Kontakt" : "Nadchodzące aukcje"}
        <span className="arrow" aria-hidden="true" />
      </Link>
    </article>
  );
}
