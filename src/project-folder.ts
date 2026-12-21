import { realpath, stat } from "node:fs/promises";
import { isAbsolute } from "node:path";
import type { ProjectSummary } from "./protocol/types.ts";

/** Resolve only a local folder selection. An explicit project ID always wins. */
export async function resolveProjectFolder(projects: readonly ProjectSummary[], folder: string) {
  if (!isAbsolute(folder)) throw new Error("Choose an absolute folder path.");
  const root = await realpath(folder);
  if (!(await stat(root)).isDirectory()) throw new Error("Choose a directory.");

  // Older clients registered aliases. Even a canonical match can have a second ID.
  let existing: ProjectSummary | undefined;
  for (const project of projects) {
    if (!isAbsolute(project.root)) continue;
    try {
      if (project.root !== root && (await realpath(project.root)) !== root) continue;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code === "ENOENT" || code === "ENOTDIR") continue;
      throw error;
    }
    if (existing && existing.id !== project.id) {
      throw new Error("Multiple projects use this folder. Choose a project from the list.");
    }
    existing = project;
  }
  return { root, existing };
}
