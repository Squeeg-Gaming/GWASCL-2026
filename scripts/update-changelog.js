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

function findUnmovedLevels(previous, current) {
  const currentIndexes = new Map(current.map((path, index) => [path, index]));
  const sharedLevels = previous.filter((path) => currentIndexes.has(path));
  const tree = new Array(current.length + 1).fill(0);
  const sequenceLengths = new Array(sharedLevels.length);
  let longestSequence = 0;

  for (let index = sharedLevels.length - 1; index >= 0; index--) {
    const reversedCurrentIndex = current.length - currentIndexes.get(sharedLevels[index]);
    let length = 0;
    for (let cursor = reversedCurrentIndex - 1; cursor > 0; cursor -= cursor & -cursor) {
      length = Math.max(length, tree[cursor]);
    }

    sequenceLengths[index] = length + 1;
    longestSequence = Math.max(longestSequence, sequenceLengths[index]);
    for (
      let cursor = reversedCurrentIndex;
      cursor < tree.length;
      cursor += cursor & -cursor
    ) {
      tree[cursor] = Math.max(tree[cursor], sequenceLengths[index]);
    }
  }

  const unmovedLevels = new Set();
  let lastCurrentIndex = -1;
  for (let index = 0; index < sharedLevels.length && longestSequence > 0; index++) {
    const currentIndex = currentIndexes.get(sharedLevels[index]);
    if (currentIndex <= lastCurrentIndex || sequenceLengths[index] < longestSequence) continue;

    unmovedLevels.add(sharedLevels[index]);
    lastCurrentIndex = currentIndex;
    longestSequence--;
  }

  return unmovedLevels;
}

function listChanges(previous, current, commit) {
  const previousRanks = new Map(previous.map((path, index) => [path, index + 1]));
  const currentRanks = new Map(current.map((path, index) => [path, index + 1]));
  const unmovedLevels = findUnmovedLevels(previous, current);
  const paths = [...new Set([...previous, ...current])];
  const date = new Date(git("show", "-s", "--format=%cI", commit))
    .toISOString()
    .slice(0, 10);

  return paths.flatMap((level) => {
    const from = previousRanks.get(level);
    const to = currentRanks.get(level);
    if (from === to || (from !== undefined && to !== undefined && unmovedLevels.has(level))) {
      return [];
    }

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

function deduplicateChanges(changes) {
  const deduplicated = [];
  const indexesByLevel = new Map();

  for (const change of changes) {
    const existingIndex = indexesByLevel.get(change.level);
    if (existingIndex === undefined) {
      indexesByLevel.set(change.level, deduplicated.length);
      deduplicated.push({ ...change });
      continue;
    }

    const existing = deduplicated[existingIndex];
    const originalFrom = existing.from;
    const finalTo = change.to;

    if (originalFrom === null && finalTo === null) {
      deduplicated.splice(existingIndex, 1);
      for (const [level, index] of indexesByLevel) {
        if (index > existingIndex) indexesByLevel.set(level, index - 1);
      }
      indexesByLevel.delete(change.level);
      continue;
    }

    if (originalFrom === null) {
      deduplicated[existingIndex] = {
        ...change,
        id: change.id,
        type: "placed",
        level: change.level,
        from: null,
        to: finalTo,
      };
      continue;
    }

    if (finalTo === null) {
      deduplicated[existingIndex] = {
        ...change,
        id: change.id,
        type: "removed",
        level: change.level,
        from: originalFrom,
        to: null,
      };
      continue;
    }

    if (originalFrom === finalTo) {
      deduplicated.splice(existingIndex, 1);
      for (const [level, index] of indexesByLevel) {
        if (index > existingIndex) indexesByLevel.set(level, index - 1);
      }
      indexesByLevel.delete(change.level);
      continue;
    }

    deduplicated[existingIndex] = {
      ...change,
      id: change.id,
      type: "moved",
      level: change.level,
      from: originalFrom,
      to: finalTo,
    };
  }

  return deduplicated;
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

for (const group of groupsByDate.values()) {
  group.changes = deduplicateChanges(group.changes);
}

const updatedChangelog = [...groupsByDate.values()]
  .filter((group) => group.changes.length > 0)
  .sort((a, b) => b.date.localeCompare(a.date));
writeFileSync(changelogPath, `${JSON.stringify(updatedChangelog, null, 2)}\n`);
