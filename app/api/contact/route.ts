import {z} from "zod";
import {deliver, mailEnabled, withinLimit} from "@/lib/mail";
import {validate} from "@/lib/validation";

const payload = z.object({
  name:z.string().trim().default(""), email:z.string().trim(), phone:z.string().trim().default(""),
  message:z.string().trim(), topic:z.string(), hp:z.string().default(""),
}).strict();
const limit = 16 * 1024;

function response(status:number) {
  return Response.json({ok:status===200}, {status,headers:{"Cache-Control":"no-store"}});
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return response(403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json" || !request.body) return response(400);
  if (Number(request.headers.get("content-length")) > limit) return response(413);
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const {value,done} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) { await reader.cancel(); return response(413); }
      chunks.push(value);
    }
  } catch { return response(400); }
  const parsed = payload.safeParse(await new Response(Buffer.concat(chunks)).json().catch(()=>null));
  if (!parsed.success || Object.keys(validate(parsed.data)).length) return response(400);
  if (!mailEnabled()) return response(503);
  try {
    const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0] ?? "local";
    if (!await withinLimit(ip)) return response(429);
    return response(await deliver(parsed.data) ? 200 : 503);
  } catch { return response(503); }
}
