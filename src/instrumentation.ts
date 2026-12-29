/** Stops a server with incomplete settings at its start, and not at the first sign-in. */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") (await import("./server/env")).env()
}
