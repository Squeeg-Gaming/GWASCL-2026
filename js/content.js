import { round, score } from './score.js';

/**

    Path to directory containing `_list.json` and all levels 

*/

const dir = '/data';

const listCache = new Map();

export async function fetchList() {
  let params = new URLSearchParams(document.location.search);

  let whichList = params.get("list");

  let listFileName = "_list";

  console.log(whichList);

  if (whichList != null) {
    if (whichList == "challenge") {
      listFileName = "_challenge-list";
    } else if (whichList == "nsgdc") {
      listFileName = "_nsgdc-list";
    } else if (whichList == "maybenew") {
      listFileName = "_maybenewlist";
    }
  }

  console.log(listFileName);

  if (listCache.has(listFileName)) {
    return listCache.get(listFileName);
  }

  const listPromise = loadList(listFileName);
  listCache.set(listFileName, listPromise);

  try {
    const list = await listPromise;
    if (!list || list.some(([, error]) => error)) {
      listCache.delete(listFileName);
    }
    return list;
  } catch (error) {
    listCache.delete(listFileName);
    throw error;
  }
}

async function loadList(listFileName) {
  try {
    const listResult = await fetch(`${dir}/${listFileName}.json`);
    if (!listResult.ok) {
      throw new Error(`Request failed with status ${listResult.status}.`);
    }

    const list = await listResult.json();
    if (!Array.isArray(list)) {
      throw new Error("List data is not an array.");
    }

    return await Promise.all(
      list.map(async (path, rank) => {
        try {
          const levelResult = await fetch(`${dir}/${encodeURIComponent(path)}.json`);
          if (!levelResult.ok) {
            throw new Error(`Request failed with status ${levelResult.status}.`);
          }

          const level = await levelResult.json();

          if (!level || typeof level !== "object" || Array.isArray(level)) {
            throw new Error("Level data is not an object.");
          }

          return [
            {
              ...level,

              path,

              records: Array.isArray(level.records)
                ? level.records
                    .filter((record) => record && typeof record === "object")
                    .sort((a, b) => (Number(b.percent) || 0) - (Number(a.percent) || 0))
                : [],
            },

            null,
          ];
        } catch (error) {
          console.error(`Failed to load level #${rank + 1} ${path}.`, error);

          return [null, path];
        }
      }),
    );
  } catch (error) {
    console.error(`Failed to load list.`, error);

    return null;
  }
}

export async function fetchPacks() {
  const packsResult = await fetch(`${dir}./pages/ListPacks.js`);

  try {
    const packs = await packsResult.json();

    return await Promise.all(
      packs.map(async (path, rank) => {
        console.error(`${dir}/packs/${path}.json`);

        const packResult = await fetch(`../data/packs/${path}.json`);

        try {
          const pack = await packResult.json();

          return [
            {
              ...pack,
            },

            null,
          ];
        } catch {
          console.error(`Failed to load pack #${rank + 1} ${path}.`);

          return [null, path];
        }
      }),
    );
  } catch {
    console.error(`Failed to load packs.`);

    return null;
  }
}

export async function fetchEditors() {
  try {
    const editorsResults = await fetch(`${dir}/_editors.json`);
    if (!editorsResults.ok) {
      throw new Error(`Request failed with status ${editorsResults.status}.`);
    }

    const editors = await editorsResults.json();
    return Array.isArray(editors) ? editors : null;
  } catch {
    return null;
  }
}

export async function fetchSwagger() {
  try {
    const swaggerResults = await fetch(`${dir}/_players.json`);

    const swagger = await swaggerResults.json();

    console.error("h1");

    console.log(swagger);

    console.log(swaggerResults);

    console.log(swagger);

    return swagger;
  } catch {
    return null;
  }
}

export async function fetchScratchIds() {
  try {
    const fetchIds = await fetch(`${dir}/_scratch-ids.json`);

    const ids = await fetchIds.json();

    console.log(fetchIds);

    console.log(ids);

    return ids;
  } catch {
    return null;
  }
}

export async function fetchWhichLeaderboard() {
  let params = new URLSearchParams(document.location.search);

  if (!params.get("type")) {
    return await fetchLeaderboard();
  }

  let whichLeaderboard = params.get("type").toLowerCase() || "h";

  if (whichLeaderboard == 'creator') {
    return await fetchCreatorLeaderboard();
  } else {
    return await fetchLeaderboard();
  }
}

export async function fetchLeaderboard(list) {
  if (list === undefined) {
    list = await fetchList();
  }

  const scoreMap = {};

  const errs = [];

  list.forEach(([level, err], rank) => {
    if (err) {
      errs.push(err);

      return;
    }

    // Verification

    const verifier = Object.keys(scoreMap).find(
      (u) => u.toLowerCase() === level.verifier.toLowerCase(),
    ) || level.verifier;

    scoreMap[verifier] ??= {
      verified: [],

      completed: [],

      progressed: [],

      created: [],
    };

    const { verified } = scoreMap[verifier];

    verified.push({
      rank: rank + 1,

      level: level.name,

      score: score(rank + 1, 100, level.percentToQualify),

      link: level.verification,
    });

    // Records

    level.records.forEach((record) => {
      const user = Object.keys(scoreMap).find(
        (u) => u.toLowerCase() === record.user.toLowerCase(),
      ) || record.user;

      scoreMap[user] ??= {
        verified: [],

        completed: [],

        progressed: [],

        created: [],
      };

      const { completed, progressed } = scoreMap[user];

      if (record.percent === 100) {
        completed.push({
          rank: rank + 1,

          level: level.name,

          score: score(rank + 1, 100, level.percentToQualify),

          link: record.link,
        });

        return;
      }

      progressed.push({
        rank: rank + 1,

        level: level.name,

        percent: record.percent,

        score: score(rank + 1, record.percent, level.percentToQualify),

        link: record.link,
      });
    });

    // Creator

    const creators = Array.isArray(level.creators)
      ? level.creators
      : level.creators
        ? [level.creators]
        : [];

    for (let index = 0; index < creators.length; index++) {
      const currentCreator = creators[index];

      const creator = Object.keys(scoreMap).find(
        (u) => u.toLowerCase() === String(currentCreator).toLowerCase(),
      ) || currentCreator;

      scoreMap[creator] ??= {
        verified: [],

        completed: [],

        progressed: [],

        created: [],
      };

      const { created } = scoreMap[creator];

      created.push({
        rank: rank + 1,

        level: level.name,

        score: 0,

        link: level.verification,
      });
    }
  });

  // Wrap in extra Object containing the user and total score

  const res = Object.entries(scoreMap).map(([user, scores]) => {
    const { created, verified, completed, progressed } = scores;

    const total = [created, verified, completed, progressed]
      .flat()

      .reduce((prev, cur) => prev + cur.score, 0);

    return {
      user,

      total: round(total),

      ...scores,
    };
  });

  // Sort by total score

  return [res.sort((a, b) => b.total - a.total), errs];
}

export async function fetchCreatorLeaderboard() {
  const list = await fetchList();

  const scoreMap = {};

  const errs = [];

  list.forEach(([level, err], rank) => {
    if (err) {
      errs.push(err);

      return;
    }

    // Verification

    const verifier = Object.keys(scoreMap).find(
      (u) => u.toLowerCase() === level.verifier.toLowerCase(),
    ) || level.verifier;

    scoreMap[verifier] ??= {
      verified: [],

      completed: [],

      progressed: [],

      created: [],
    };

    const { verified } = scoreMap[verifier];

    verified.push({
      rank: rank + 1,

      level: level.name,

      score: 0,

      link: level.verification,
    });

    // Records

    level.records.forEach((record) => {
      const user = Object.keys(scoreMap).find(
        (u) => u.toLowerCase() === record.user.toLowerCase(),
      ) || record.user;

      scoreMap[user] ??= {
        verified: [],

        completed: [],

        progressed: [],

        created: [],
      };

      const { completed, progressed } = scoreMap[user];

      if (record.percent === 100) {
        completed.push({
          rank: rank + 1,

          level: level.name,

          score: 0,

          link: record.link,
        });

        return;
      }

      progressed.push({
        rank: rank + 1,

        level: level.name,

        percent: record.percent,

        score: 0,

        link: record.link,
      });
    });

    // Creator

    const creators = Array.isArray(level.creators)
      ? level.creators
      : level.creators
        ? [level.creators]
        : [];

    for (let index = 0; index < creators.length; index++) {
      const currentCreator = creators[index];

      const creator = Object.keys(scoreMap).find(
        (u) => u.toLowerCase() === String(currentCreator).toLowerCase(),
      ) || currentCreator;

      scoreMap[creator] ??= {
        verified: [],

        completed: [],

        progressed: [],

        created: [],
      };

      const { created } = scoreMap[creator];

      created.push({
        rank: rank + 1,

        level: level.name,

        score: 1,

        link: level.verification,
      });
    }
  });

  // Wrap in extra Object containing the user and total score

  const res = Object.entries(scoreMap).map(([user, scores]) => {
    const { created, verified, completed, progressed } = scores;

    const total = [created, verified, completed, progressed]
      .flat()

      .reduce((prev, cur) => prev + cur.score, 0);

    return {
      user,

      total: round(total),

      ...scores,
    };
  });

  // Sort by total score

  return [res.sort((a, b) => b.total - a.total), errs];
}

export async function fetchScratchPFPs() {
  const list = await fetchList();

  const scoreMap = {};

  const errs = [];

  list.forEach(([level, err], rank) => {
    if (err) {
      errs.push(err);

      return;
    }

    const creators = Array.isArray(level.creators)
      ? level.creators
      : level.creators
        ? [level.creators]
        : [];

    for (let index = 0; index < creators.length; index++) {
      const currentCreator = creators[index];

      const creator = Object.keys(scoreMap).find(
        (u) => u.toLowerCase() === String(currentCreator).toLowerCase(),
      ) || currentCreator;

      scoreMap[creator] ??= {
        verified: [],

        completed: [],

        progressed: [],
      };

      const { verified } = scoreMap[creator];

      verified.push({
        rank: rank + 1,

        level: level.name,

        score: 1,

        link: level.verification,
      });
    }
  });

  // Wrap in extra Object containing the user and total score

  const res = Object.entries(scoreMap).map(([user, scores]) => {
    const { verified, completed, progressed } = scores;

    const total = [verified, completed, progressed]
      .flat()

      .reduce((prev, cur) => prev + cur.score, 0);

    return {
      user,

      total: round(total),

      ...scores,
    };
  });

  // Sort by total score

  return [res.sort((a, b) => b.total - a.total), errs];
}
