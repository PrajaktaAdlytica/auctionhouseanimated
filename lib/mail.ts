import {createHmac} from "node:crypto";
import legal from "@/content/legal.pl.json";
import {getTopic, topics, type Inquiry} from "./validation";

export function mailEnabled() {
  return Boolean(legal["polityka-prywatnosci"].paragraphs.length &&
    process.env.MAIL_PROVIDER === "resend" && process.env.MAIL_API_KEY &&
    process.env.CONTACT_TO && process.env.CONTACT_FROM &&
    process.env.RATE_LIMIT_URL && process.env.RATE_LIMIT_TOKEN);
}

export async function withinLimit(ip: string) {
  const key = createHmac("sha256",process.env.RATE_LIMIT_TOKEN!).update(ip).digest("hex");
  const script = "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],600) end; return n";
  const response = await fetch(process.env.RATE_LIMIT_URL!, {
    method: "POST",
    headers: {Authorization: "Bearer " + process.env.RATE_LIMIT_TOKEN, "Content-Type":"application/json"},
    body: JSON.stringify(["EVAL",script,1,"inquiry:" + key]),
    cache: "no-store", signal: AbortSignal.timeout(4000)
  });
  if (!response.ok) throw new Error("Limiter unavailable");
  const {result} = await response.json();
  if (!Number.isInteger(result)) throw new Error("Invalid limiter response");
  return result <= 5;
}

export async function deliver(data: Inquiry) {
  const topic = getTopic(data.topic);
  if (!topic) return false;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST", cache:"no-store", signal: AbortSignal.timeout(10000),
    headers: {Authorization: "Bearer " + process.env.MAIL_API_KEY, "Content-Type":"application/json"},
    body: JSON.stringify({
      from:process.env.CONTACT_FROM, to:[process.env.CONTACT_TO], reply_to:data.email,
      subject: "CARAT&CO. – " + topics[topic],
      text: [data.name, data.email, data.phone, "", data.message].join("\n"),
    })
  });
  return response.ok && Boolean((await response.json()).id);
}
