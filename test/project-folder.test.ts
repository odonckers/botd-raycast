import assert from "node:assert/strict";
import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { resolveProjectFolder } from "../src/project-folder.ts";

test("the folder picker reuses one project for real and symlink paths", async (t) => {
  const home = await mkdtemp(join(tmpdir(), "botd-project-folder-"));
  t.after(() => rm(home, { recursive: true, force: true }));
  const direct = join(home, "real project");
  const alias = join(home, "alias project");
  await mkdir(direct);
  await symlink(direct, alias);
  const root = await realpath(direct);
  const stored = { id: "one-project", title: "Existing project title", root, created_at: 0 };
  const stale = { ...stored, id: "stale", root: join(home, "removed") };

  assert.deepEqual(await resolveProjectFolder([], alias), { root, existing: undefined });
  assert.deepEqual(await resolveProjectFolder([stale, stored], direct), { root, existing: stored });
  assert.deepEqual(await resolveProjectFolder([stale, stored], alias), { root, existing: stored });

  await assert.rejects(resolveProjectFolder([stored], join(home, "missing")), { code: "ENOENT" });

  const legacy = { ...stored, root: alias };
  assert.deepEqual(await resolveProjectFolder([stale, legacy], direct), { root, existing: legacy });
});

test("conflicting IDs require explicit project selection in either order", async (t) => {
  const home = await mkdtemp(join(tmpdir(), "botd-ambiguous-"));
  t.after(() => rm(home, { recursive: true, force: true }));
  const root = join(home, "real folder");
  const alias = join(home, "linked folder");
  await mkdir(root);
  await symlink(root, alias);
  const one = { id: "one", title: "One", root: await realpath(root), created_at: 0 };
  const two = { ...one, id: "two", root: alias };
  await assert.rejects(resolveProjectFolder([one, two], alias), /multiple projects/i);
  await assert.rejects(resolveProjectFolder([two, one], root), /multiple projects/i);
});

test("same-named directories are distinct and broken selections never create a project", async (t) => {
  const home = await mkdtemp(join(tmpdir(), "botd-distinct-"));
  t.after(() => rm(home, { recursive: true, force: true }));
  const root = join(home, "one", "project");
  const other = join(home, "two", "project");
  await mkdir(root, { recursive: true });
  await mkdir(other, { recursive: true });
  const stored = { id: "one", title: "project", root, created_at: 0 };
  assert.deepEqual(await resolveProjectFolder([stored], other), { root: await realpath(other), existing: undefined });
  const file = join(home, "file");
  await writeFile(file, "fixture");
  await assert.rejects(resolveProjectFolder([], file), /directory/);
  await assert.rejects(resolveProjectFolder([], "relative"), /absolute/);
  const broken = join(home, "missing alias");
  await symlink(join(home, "absent"), broken);
  await assert.rejects(resolveProjectFolder([stored], broken), { code: "ENOENT" });
  const loop = join(home, "loop");
  await symlink(loop, loop);
  await assert.rejects(resolveProjectFolder([{ ...stored, root: loop }], other), { code: "ELOOP" });
});
