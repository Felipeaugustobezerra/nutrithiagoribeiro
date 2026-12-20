// Called from browser interaction handlers; tabindex=-1 keeps targets out of Tab order.
export function focusSection(id: string) {
  document.getElementById(id)?.focus({ preventScroll: true });
}
