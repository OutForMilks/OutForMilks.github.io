// Shared helpers for pages built from the TOML files in /content.
import { parse } from "https://cdn.jsdelivr.net/npm/smol-toml@1.9.1/+esm";

export async function loadToml(url) {
  // "no-cache" revalidates, so edits show up without a hard refresh
  const response = await fetch(url, { cache: "no-cache" });
  if (!response.ok) {
    throw new Error(`${url}: HTTP ${response.status}`);
  }
  return parse(await response.text());
}

// "research_experience" -> "Research Experience"
export function tabName(id) {
  return id
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
