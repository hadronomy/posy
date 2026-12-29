/** A ref for a field that appears because the person asked for it. It stays the same, so it runs one time. */
export const focusOn = (element: HTMLElement | null) => element?.focus({ preventScroll: true })
