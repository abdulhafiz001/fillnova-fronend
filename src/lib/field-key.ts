/**
 * Turns a human label into the snake_case token used in templates.
 * "Client Full Name" -> "client_full_name"
 */
export function slugifyFieldKey(label: string): string {
  const normalized = label
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .replace(/_+/g, "_");

  return normalized || "field";
}

export function uniqueFieldKey(label: string, existingKeys: string[]): string {
  const base = slugifyFieldKey(label);
  if (!existingKeys.includes(base)) return base;

  let suffix = 2;
  while (existingKeys.includes(`${base}_${suffix}`)) suffix += 1;
  return `${base}_${suffix}`;
}
