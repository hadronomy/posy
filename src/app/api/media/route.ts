import { currentEditor } from "@/server/auth"
import { NotAPicture, store, uploadLimit } from "@/server/pictures"

export async function POST(request: Request) {
  if (!(await currentEditor())) return Response.json({ message: "Inicia sesión otra vez." }, { status: 401 })
  if (Number(request.headers.get("content-length") ?? Infinity) > uploadLimit)
    return Response.json({ message: "La imagen pesa demasiado. El máximo es 25 MB." }, { status: 413 })
  try {
    return Response.json({ image: await store(Buffer.from(await request.arrayBuffer())) })
  } catch (cause) {
    if (cause instanceof NotAPicture)
      return Response.json({ message: "Elige una imagen JPG, PNG o WebP." }, { status: 415 })
    throw cause
  }
}
