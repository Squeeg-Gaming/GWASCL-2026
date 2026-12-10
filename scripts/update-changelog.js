const { execFileSync } = require("node:child_process");
const { readFileSync, writeFileSync } = require("node:fs");

const listPath = "data/_list.json";
const changelogPath = "data/_changelog.json";
const [before, after] = process.argv.slice(2);

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8" }).trim();
}

function readList(revision) {
  const list = JSON.parse(git("show", `${revision}:${listPath}`));
  if (!Array.isArray(list) || list.some((path) => typeof path !== "string")) {
    throw new Error(`${listPath} must contain an array of level paths.`);
  }
  return list;
}

function listChanges(previous, current, commit) {
  const previousRanks = new Map(previous.map((path, index) => [path, index + 1]));
  const currentRanks = new Map(current.map((path, index) => [path, index + 1]));
  const paths = [...new Set([...previous, ...current])];
  const date = new Date(git("show", "-s", "--format=%cI", commit))
    .toISOString()
    .slice(0, 10);

  return paths.flatMap((level) => {
    const from = previousRanks.get(level);
    const to = currentRanks.get(level);
    if (from === to) return [];

    return [{
      id: `${commit}:${level}`,
      type: from === undefined ? "placed" : to === undefined ? "removed" : "moved",
      level,
      from: from ?? null,
      to: to ?? null,
      date,
    }];
  });
}

if (!before || !after || /^0+$/.test(before)) {
  console.log("No prior list revision to compare; changelog was not changed.");
  process.exit(0);
}

const changelog = JSON.parse(readFileSync(changelogPath, "utf8"));
if (!Array.isArray(changelog)) {
  throw new Error(`${changelogPath} must contain an array.`);
}

const groupsByDate = new Map(changelog.map((group) => [group.date, group]));
const commits = git("rev-list", "--reverse", "--first-parent", `${before}..${after}`)
  .split(/\r?\n/)
  .filter(Boolean);

for (const commit of commits) {
  const changedPaths = git("diff-tree", "--no-commit-id", "--name-only", "-r", "-m", commit)
    .split(/\r?\n/);
  if (!changedPaths.includes(listPath)) continue;

  const parent = git("rev-parse", `${commit}^1`);
  const changes = listChanges(readList(parent), readList(commit), commit);
  for (const change of changes) {
    const { date } = change;
    let group = groupsByDate.get(date);
    if (!group) {
      group = { date, changes: [] };
      groupsByDate.set(date, group);
    }

    if (!group.changes.some((existing) => existing.id === change.id)) {
      group.changes.push(change);
    }
  }
}

const updatedChangelog = [...groupsByDate.values()]
  .filter((group) => group.changes.length > 0)
  .sort((a, b) => b.date.localeCompare(a.date));
writeFileSync(changelogPath, `${JSON.stringify(updatedChangelog, null, 2)}\n`);
