import { upload } from "@/server/pictures"

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const content = await upload((await params).file)
  if (!content) return new Response("Not found\n", { status: 404 })
  return new Response(new Uint8Array(content), {
    // The name is the hash of the picture, so the content of an address never changes.
    headers: { "content-type": "image/webp", "cache-control": "public, max-age=31536000, immutable" },
  })
}
