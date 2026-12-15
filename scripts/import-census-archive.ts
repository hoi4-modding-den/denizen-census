import { readFile } from "node:fs/promises";
import path from "node:path";
import { parse } from "csv-parse/sync";
import { pool } from "../app/db";
import nameMap from "../app/census/results/nameMap.json";

type CsvRow = Record<string, string>;

type ImportQuestion = {
  id: string;
  type:
    | "inputField"
    | "multipleChoice"
    | "linearScale"
    | "dropdown";
  label: string;
  required?: boolean;
  min?: number;
  max?: number;
  options?: Array<{ label: string; value: string }>;
};

const archives = [
  {
    year: 2024,
    file: "HOI4 Modding Den 2024 Census.csv",
  },
  {
    year: 2025,
    file: "HOI4 Modding Den 2025 Census .csv",
  },
  {
    year: 2026,
    file: "HOI4 Modding Den 2026 Census.csv",
  },
];

const closeDates: Record<number, string> = {
  2024: "2024-02-28T23:59:59Z",
  2025: "2025-02-28T23:59:59Z",
  2026: "2026-02-28T23:59:59Z",
};

function headerText(header: string): string {
  return header
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function canonicalId(header: string): string {
  const text = headerText(header);

  if (text.includes("where did you get")) return "origin";
  if (text === "what country are you from") return "country";
  if (text.includes("how many languages")) return "languages";

  if (
    text.includes("opinion of the hoi4 modding den discord")
  ) {
    return "discord";
  }

  if (
    text.includes("opinion of the r hoi4modding subreddit")
  ) {
    return "subreddit";
  }

  if (text.includes("gender")) return "gender";
  if (text.includes("sexuality")) return "sexuality";
  if (text.includes("generation")) return "generation";
  if (text.includes("political alignment")) {
    return "politicalAlignment";
  }
  if (text.includes("religion")) return "religion";
  if (text.includes("highest level of education")) {
    return "education";
  }
  if (text.includes("are you excited")) return "excited";

  if (
    text.includes("used ai") ||
    text.includes("have you used ai")
  ) {
    return "aiOpinion";
  }

  if (text.includes("newly revived themes")) {
    return "themesOpinion";
  }

  if (text.includes("new channel layout")) {
    return "channelLayoutOpinion";
  }

  if (text.includes("verified established teams")) {
    return "verifiedTeams";
  }

  if (
    text.includes("favourite moderator") ||
    text.includes("favorite moderator")
  ) {
    return "favouriteMod";
  }

  return text
    .replace(/\s+/g, "_")
    .replace(/^_+|_+$/g, "") || "answer";
}

function normalizeCountry(value: string): string | null {
  const query = value.trim().toLowerCase();
  if (!query) return null;

  const feature = nameMap.features.find((item) => {
    const properties = item.properties;

    return (
      properties.alpha2.toLowerCase() === query ||
      properties.alpha3?.toLowerCase() === query ||
      properties.names.some(
        (name) => name.toLowerCase() === query,
      ) ||
      properties.abbreviation?.toLowerCase() === query
    );
  });

  if (feature) {
    return feature.properties.alpha2;
  }

  const aliases: Record<string, string> = {
    usa: "US",
    "u.s.a.": "US",
    "united states": "US",
    america: "US",
    uk: "GB",
    "u.k.": "GB",
    "united kingdom": "GB",
    "great britain": "GB",
    england: "GB",
    turkey: "TR",
    turkiye: "TR",
    czechia: "CZ",
    "czech republic": "CZ",
  };

  return aliases[query] ?? null;
}

function normalizeLinearScale(value: string): string | null {
  const match = value.trim().match(/\d+/);
  return match ? String(Number(match[0])) : null;
}

function normalizeChoice(
  id: string,
  value: string,
): { label: string; value: string } | null {
  const clean = value.trim();
  if (!clean) return null;

  const normalized = clean.toLowerCase();

  const groups: Record<
    string,
    Record<string, [string, string]>
  > = {
    origin: {
      reddit: ["Reddit", "reddit"],
      discord: ["Discord", "discord"],
      other: ["Other", "other"],
    },
    gender: {
      male: ["Male", "male"],
      female: ["Female", "female"],
      "non-binary": ["Non-binary", "enby"],
      enby: ["Non-binary", "enby"],
      other: ["Other", "other"],
      "prefer not to say": ["Prefer not to say", "opt_out"],
    },
    sexuality: {
      "heterosexual (straight)": ["Heterosexual", "hetero"],
      heterosexual: ["Heterosexual", "hetero"],
      homosexual: ["Homosexual", "gay"],
      gay: ["Homosexual", "gay"],
      bisexual: ["Bisexual", "bi"],
      "bisexual or pansexual": [
        "Bisexual or Pansexual",
        "bi_pan",
      ],
      asexual: ["Asexual", "asexual"],
      pansexual: ["Pansexual", "pan"],
      demisexual: ["Demisexual", "demi"],
      queer: ["Queer", "queer"],
      questioning: ["Questioning", "questioning"],
      "prefer not to say": ["Prefer not to say", "opt_out"],
    },
    generation: {
      "gen z": ["Generation Z", "gen_z"],
      "gen z (1997-2010)": ["Generation Z", "gen_z"],
      millennial: ["Millennial", "millennials"],
      millenial: ["Millennial", "millennials"],
      "millenial (1981-1996)": [
        "Millennial",
        "millennials",
      ],
      "gen x": ["Generation X", "gen_x"],
      "generation x": ["Generation X", "gen_x"],
      boomer: ["Baby Boomer", "boomers"],
      boomers: ["Baby Boomer", "boomers"],
      "generation alpha": ["Generation Alpha", "gen_alpha"],
      "gen alpha (2010-2025)": [
        "Generation Alpha",
        "gen_alpha",
      ],
    },
    politicalAlignment: {
      "far left": ["Far Left", "far_left"],
      left: ["Left", "left"],
      "left wing": ["Left", "left"],
      "moderate left": ["Moderate Left", "mod_left"],
      centrist: ["Centrist", "center"],
      center: ["Centrist", "center"],
      "moderate right": ["Moderate Right", "mod_right"],
      "right wing": ["Right", "right"],
      right: ["Right", "right"],
      "far right": ["Far Right", "far_right"],
      "prefer not to say": ["Prefer not to say", "opt_out"],
    },
    religion: {
      christianity: ["Christianity", "christian"],
      christian: ["Christianity", "christian"],
      islam: ["Islam", "islam"],
      judaism: ["Judaism", "judaism"],
      jewish: ["Judaism", "judaism"],
      hinduism: ["Hinduism", "hindu"],
      buddhism: ["Buddhism", "buddhist"],
      paganism: ["Paganism", "paganism"],
      "agnostic or athiest": [
        "Agnostic or Atheist",
        "agnostic",
      ],
      "agnostic or atheist": [
        "Agnostic or Atheist",
        "agnostic",
      ],
      "none (nihilism/atheism)": [
        "Agnostic or Atheist",
        "agnostic",
      ],
      other: ["Other", "other"],
      "prefer not to say": ["Prefer not to say", "opt_out"],
    },
    education: {
      "middle school or lower": [
        "Middle School or lower",
        "middle_school",
      ],
      "middle school (primary school) or less": [
        "Middle School or lower",
        "middle_school",
      ],
      "high school diploma/equivalent": [
        "High School Diploma",
        "high_school_grad",
      ],
      "associates degree or trade": [
        "Associate's Degree",
        "associates_degree",
      ],
      "associate's degree": [
        "Associate's Degree",
        "associates_degree",
      ],
      "associates degree": [
        "Associate's Degree",
        "associates_degree",
      ],
      "bachelors degree/undergraduate/equivalent": [
        "Bachelor's Degree",
        "bachelors_degree",
      ],
      "bachelors degree/undergraduate": [
        "Bachelor's Degree",
        "bachelors_degree",
      ],
      "bachelor's degree": [
        "Bachelor's Degree",
        "bachelors_degree",
      ],
      "masters degree/postgrad/equivalent": [
        "Master's Degree",
        "masters_degree",
      ],
      "master's degree": [
        "Master's Degree",
        "masters_degree",
      ],
      "doctorate or professional degree": [
        "Doctorate or Professional Degree",
        "doctorate_degree",
      ],
    },
    excited: {
      yes: ["Yes", "yes"],
      no: ["No", "no"],
    },
    aiOpinion: {
      "yes": ["Yes", "yes"],
      "yes and it has worked": [
        "Yes, and it has worked",
        "yes_worked",
      ],
      "yes and it has not worked": [
        "Yes, and it has not worked",
        "yes_not_worked",
      ],
      "no i have not but might in the future": [
        "No, but might in the future",
        "no_maybe",
      ],
      "no i have not and do not plan to": [
        "No, and do not plan to",
        "no_never",
      ],
      "no, i have not, and do not plan to": [
        "No, and do not plan to",
        "no_never",
      ],
    },
    themesOpinion: {
      "i love them": ["I love them", "love"],
      "i like them": ["I like them", "like"],
      "no opinion": ["No opinion", "none"],
    },
    channelLayoutOpinion: {
      "i love them": ["I love them", "love"],
      "i like them": ["I like them", "like"],
      "no opinion": ["No opinion", "none"],
    },
    verifiedTeams: {
      yes: ["Yes", "yes"],
      no: ["No", "no"],
    },
  };

  const exact = groups[id]?.[normalized];
  if (exact) {
    return { label: exact[0], value: exact[1] };
  }

  return {
    label: clean,
    value: clean
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, ""),
  };
}

function inferQuestion(
  header: string,
  values: string[],
): ImportQuestion {
  const id = canonicalId(header);
  const text = headerText(header);

  if (id === "country") {
    return {
      id,
      type: "dropdown",
      label: header,
      options: nameMap.features.map((feature) => ({
        label: feature.properties.names[0],
        value: feature.properties.alpha2,
      })),
    };
  }

  if (
    id === "languages" ||
    id === "discord" ||
    id === "subreddit"
  ) {
    const numbers = values
      .map(normalizeLinearScale)
      .filter((value): value is string => value !== null)
      .map(Number);

    return {
      id,
      type: "linearScale",
      label: header,
      min: numbers.length ? Math.min(...numbers) : 1,
      max: numbers.length ? Math.max(...numbers) : 10,
    };
  }

  const choiceIds = new Set([
    "origin",
    "gender",
    "sexuality",
    "generation",
    "politicalAlignment",
    "religion",
    "education",
    "excited",
    "aiOpinion",
    "themesOpinion",
    "channelLayoutOpinion",
    "verifiedTeams",
    "favouriteMod",
  ]);

  if (choiceIds.has(id)) {
    const options = new Map<
      string,
      { label: string; value: string }
    >();

    for (const value of values) {
      const option = normalizeChoice(id, value);
      if (option) {
        options.set(option.value, option);
      }
    }

    return {
      id,
      type: "multipleChoice",
      label: header,
      options: [...options.values()],
    };
  }

  return {
    id,
    type: "inputField",
    label: header,
  };
}

function normalizeAnswer(
  id: string,
  value: string,
): unknown {
  const clean = value.trim();
  if (!clean) return null;

  if (id === "country") {
    return normalizeCountry(clean);
  }

  if (
    id === "languages" ||
    id === "discord" ||
    id === "subreddit"
  ) {
    return normalizeLinearScale(clean);
  }

  const choiceIds = new Set([
    "origin",
    "gender",
    "sexuality",
    "generation",
    "politicalAlignment",
    "religion",
    "education",
    "excited",
    "aiOpinion",
    "themesOpinion",
    "channelLayoutOpinion",
    "verifiedTeams",
    "favouriteMod",
  ]);

  if (choiceIds.has(id)) {
    return normalizeChoice(id, clean)?.value ?? clean;
  }

  return clean;
}

async function importArchive(
  year: number,
  fileName: string,
) {
  const filePath = path.join(
    process.cwd(),
    "archives",
    fileName,
  );

  const csv = await readFile(filePath, "utf8");

  const rows = parse<CsvRow>(csv, {
    columns: true,
    bom: true,
    skip_empty_lines: true,
  });

  if (rows.length === 0) {
    throw new Error(`No rows found in ${fileName}`);
  }

  const firstRow = rows[0];

  const headers = Object.keys(firstRow).filter(
    (header) =>
      headerText(header) !== "timestamp" &&
      !headerText(header).includes("captcha"),
  );

  const questions: ImportQuestion[] = headers.map(
    (header) => {
      const values = rows
        .map((row) => row[header] ?? "")
        .filter((value) => value.trim() !== "");

      return inferQuestion(header, values);
    },
  );

  await pool.query(
    `INSERT INTO census_forms (
       census_year,
       closes_at,
       questions
     )
     VALUES ($1, $2, $3::jsonb)
     ON CONFLICT (census_year) DO UPDATE
     SET
       closes_at = EXCLUDED.closes_at,
       questions = EXCLUDED.questions`,
    [
      year,
      closeDates[year] ?? `${year}-02-28T23:59:59Z`,
      JSON.stringify([
        {
          sectionId: `archive-${year}`,
          sectionTitle: `${year} Census Archive`,
          questions,
        },
      ]),
    ],
  );

  for (const [index, row] of rows.entries()) {
    const answers: Record<string, unknown> = {};

    for (const header of headers) {
      const id = canonicalId(header);
      const normalized = normalizeAnswer(
        id,
        row[header] ?? "",
      );

      if (normalized !== null) {
        answers[id] = normalized;
      }
    }

    const timestampHeader = Object.keys(firstRow).find(
      (header) =>
        headerText(header) === "timestamp",
    );

    const submittedAt =
      timestampHeader && row[timestampHeader]
        ? new Date(row[timestampHeader]).toISOString()
        : closeDates[year];

    await pool.query(
      `INSERT INTO census_submissions (
         census_identity,
         census_year,
         answers,
         status,
         submitted_at
       )
       VALUES ($1, $2, $3::jsonb, 'submitted', $4)
       ON CONFLICT (census_identity, census_year)
       DO UPDATE SET
         answers = EXCLUDED.answers,
         status = EXCLUDED.status,
         submitted_at = EXCLUDED.submitted_at`,
      [
        `archive:${year}:${index + 1}`,
        year,
        JSON.stringify(answers),
        submittedAt,
      ],
    );
  }

  console.log(`Imported ${rows.length} rows for ${year}`);
}

async function main() {
  for (const archive of archives) {
    await importArchive(archive.year, archive.file);
  }

  await pool.end();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});