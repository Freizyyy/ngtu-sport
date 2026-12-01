import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Match } from "./types";

const FILE = path.join(process.cwd(), "data", "season.json");

export async function readMatches(): Promise<Match[]> {
  try {
    const raw = await readFile(FILE, "utf8");
    const parsed = JSON.parse(raw) as { matches?: Match[] };
    return Array.isArray(parsed.matches) ? parsed.matches : [];
  } catch {
    return [];
  }
}

export async function writeMatches(matches: Match[]): Promise<void> {
  await mkdir(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify({ matches }, null, 2), "utf8");
  await rename(tmp, FILE);
}
