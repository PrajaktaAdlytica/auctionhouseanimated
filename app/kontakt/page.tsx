import {RoomArrival} from "@/components/wing";
import {metadataFor, pageFor} from "@/lib/content";
import {mailEnabled} from "@/lib/mail";
import {Art, Heading} from "@/components/editorial";
import {InquiryForm} from "@/components/inquiry";

const page = pageFor("/kontakt");
export const metadata = metadataFor(page);

export default async function Contact({searchParams}: {searchParams: Promise<{temat?: string | string[]}>}) {
  const {temat} = await searchParams;
  const initialTopic = typeof temat === "string" ? temat : "";
  return (
    <>
      {!initialTopic && <RoomArrival href={page.route} />}
      <section className="wrap inner contact split" id="wiadomosc" tabIndex={-1}>
        <Heading copy={page.copy_pl} accent="wyjątkowych przedmiotach." />
        <InquiryForm
          key={initialTopic}
          initialTopic={initialTopic}
          copy={page.copy_pl}
          enabled={mailEnabled()}
        />
        <Art id={page.asset_ids[0]} caption={page.copy_pl[3]} />
      </section>
    </>
  );
}
