import type { TemplateToken } from "@/types/template";

const TOKEN_PATTERN = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;

export function detectTokens(source: string): TemplateToken[] {
  const seen = new Set<string>();
  const tokens: TemplateToken[] = [];

  for (const match of source.matchAll(TOKEN_PATTERN)) {
    const key = match[1].toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    tokens.push({
      id: `tok_${key}`,
      raw: `{{ ${key} }}`,
      key,
    });
  }

  return tokens;
}

export function templateFormatFromName(fileName: string) {
  return fileName.toLowerCase().endsWith(".docx") ? "docx" : "pdf";
}
