/** Scrolls the page in the editor to one of its parts. */
export function reveal(selector: string) {
  const stage = document.getElementById("stage")
  const part = stage?.querySelector(selector)
  if (!stage || !part) return
  const top = part.getBoundingClientRect().top - stage.getBoundingClientRect().top + stage.scrollTop - 40
  stage.scrollTo({ top: Math.max(0, top) })
}
