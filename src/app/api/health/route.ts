import { published } from "@/server/store"

export const dynamic = "force-dynamic"

/** A page that the server cannot read is a fault. A page that nobody published yet is not. */
export async function GET() {
  await published()
  return new Response("ok\n")
}
