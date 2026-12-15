/**
 * Keeps a single uploaded SVG document and removes scriptable content.
 */
export function sanitizeSvg(raw: string): string | null {
  const trimmed = raw.trim();
  if (trimmed.length === 0 || trimmed.length > 100_000) {
    return null;
  }

  const withoutScripts = trimmed
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/\son\w+\s*=\s*(['"]).*?\1/gi, "")
    .replace(/\son\w+\s*=\s*[^\s>]+/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/data:/gi, "");

  const start = withoutScripts.toLowerCase().indexOf("<svg");
  const end = withoutScripts.toLowerCase().lastIndexOf("</svg>");
  if (start < 0 || end < start) {
    return null;
  }

  return withoutScripts.slice(start, end + "</svg>".length);
}
