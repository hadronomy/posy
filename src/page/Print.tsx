import { imageSources } from "./images"
import type { ImageRef } from "./schema"

/** A picture of the page in the ink of its template. */
export function Print({ image, sizes = "(max-width: 700px) 92vw, 640px" }: { image: ImageRef; sizes?: string }) {
  return <img alt="" className="print" loading="lazy" decoding="async" {...imageSources(image, sizes)} />
}
