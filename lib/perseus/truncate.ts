/** Trim text to a meta-description-safe length without cutting mid-word. */
export function metaTruncate(text: string, max = 155): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  const trimmed = lastSpace > 0 ? cut.slice(0, lastSpace) : cut;
  return trimmed.replace(/[.,;:]+$/, "") + "…";
}
