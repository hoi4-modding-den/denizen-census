import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { FormQuestion } from "@/app/components/formSection";
import { parseJsonC } from "@/app/jsonCtoJson";
import countries from "@/app/components/censusQuestions/countries.json";

const countryOptions = Object.values(countries).flatMap((region) =>
    region.countries.map((country) => ({
        label: country.label,
        value: country.code,
        group: region.label,
    })),
);

export const sectionIds = [
    "introduction",
    "demographics",
    "personal",
    "serverFeedback",
    "submission"
] as const;

export type SectionId = (typeof sectionIds)[number];

export interface CensusSection {
    sectionId: SectionId;
    sectionTitle: string;
    sectionDescription?: string;
    questions: FormQuestion[];
}

function object(val: unknown): Record<string, unknown> {
    if (!val || typeof val !== "object" || Array.isArray(val)) {
        throw new Error("Expected an object");
    }

    return val as Record<string, unknown>;
}

function text(val: unknown, field: string): string {
    if (typeof val !== "string") {
        throw new Error(`Expected a string for field ${field}`);
    }

    return val;
}

function options(value: unknown) {
    if (value === "${countries.json}") return countryOptions;

    if (!Array.isArray(value)) {
        throw new Error("Expected an array of options");
    }

    return value.map((item) => {
        const option = object(item);
        return {
        label: text(option.label, "option.label"),
        value: text(option.value, "option.value"),
        };
    });
}

function parseQuestion(val: unknown, censusYear: string): FormQuestion {
    const question = object(val);
    const base = {
        id: text(question.id, "question.id"),
        label: text(question.label, "question.label").replaceAll(
            "${year}",
            question.isPast === true ? String(Number(censusYear) - 1) : censusYear,
        ),
        ...(typeof question.isPast === "boolean" ? { isPast: question.isPast } : {}),
        ...(typeof question.required === "boolean" ? { required: question.required } : {}),
        ...(typeof question.helperText === "string" ? { helperText: question.helperText } : {}),
    };

    switch (question.type) {
        case "radio":
            return { ...base, type: "multipleChoice", mode: "single", options: options(question.options) };
        case "multipleChoice":
            if (question.mode !== "single" && question.mode !== "multiple") {
                throw new Error("Invalid multipleChoice mode");
            }

            return { ...base, type: "multipleChoice", mode: question.mode, options: options(question.options) };
        case "inputField":
        return {
            ...base,
            type: "inputField",
            inputType: ["text", "email", "number", "tel"].includes(String(question.inputType))
            ? question.inputType as "text" | "email" | "number" | "tel"
            : "text",
            ...(typeof question.placeholder === "string" && { placeholder: question.placeholder }),
        };
        case "linearScale":
        if (typeof question.min !== "number" || typeof question.max !== "number" ||
            !Number.isInteger(question.min) || !Number.isInteger(question.max) ||
            question.max < question.min) throw new Error("Invalid linearScale range");
        return {
            ...base, type: "linearScale", min: question.min, max: question.max,
            ...(typeof question.minLabel === "string" && { minLabel: question.minLabel }),
            ...(typeof question.maxLabel === "string" && { maxLabel: question.maxLabel }),
        };
        case "dropdown":
        return { ...base, type: "dropdown", options: options(question.options) };
        case "captcha":
        return {
            ...base, type: "captcha",
            ...(typeof question.placeholder === "string" && { placeholder: question.placeholder }),
        };
        default:
        throw new Error(`Unsupported question type: ${String(question.type)}`);
    }
}

export function isSectionId(val: unknown): val is SectionId {
    return (sectionIds as readonly string[]).includes(String(val));
}

export async function loadSection(sectionId: SectionId): Promise<CensusSection> {
    const file = join(process.cwd(), "app", "components","censusQuestions", `${sectionId}.jsonc`);
    const raw = object(parseJsonC(await readFile(file, "utf-8")));

    if (raw.sectionId !== sectionId || !Array.isArray(raw.questions)) {
        throw new Error(`Invalid section data for ${sectionId}`);
    }

    const censusYear = process.env.CENSUS_YEAR;
    if (!censusYear || !/^\d+$/.test(censusYear)) {
        throw new Error("CENSUS_YEAR is not set or invalid");
    }

    return {
        sectionId,
        sectionTitle: text(raw.sectionTitle, "sectionTitle"),
        ...(typeof raw.sectionDescription === "string" && {
            sectionDescription: raw.sectionDescription,
        }),
        questions: raw.questions.map((question) => parseQuestion(question, censusYear)),
    }
}