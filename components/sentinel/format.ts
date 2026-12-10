/** Detector text carries a "DRY RUN → " prefix for the backend; visitors see the action itself. */
export function plainAction(text: string): string {
  const stripped = text.replace(/^\s*DRY RUN\s*(?:→|->|:|-)?\s*/i, "").trim();
  return stripped ? stripped.charAt(0).toUpperCase() + stripped.slice(1) : text;
}
