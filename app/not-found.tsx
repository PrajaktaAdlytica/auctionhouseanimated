import Link from "next/link";

export default function NotFound() {
  return <section className="wrap inner notice">
    <p className="eyebrow">404</p><h1>Nie znaleźliśmy tej strony.</h1>
    <Link href="/" className="action solid">Wróć na stronę główną</Link>
  </section>;
}
