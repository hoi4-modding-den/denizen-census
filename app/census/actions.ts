"use server";

import { auth, getCensusIdentity } from "@/auth";
import { pool } from "@/app/db";
import { redirect } from "next/navigation";
import { type SectionId, CensusSection, isSectionId, loadSection, sectionIds } from "./sections";

type StoredAnswers = Record<string, string | string[]>;

function validateSectionAnswers(section: CensusSection, formData: FormData, enforceRequired = true): StoredAnswers {
    const answers: StoredAnswers = {};

    for (const question of section.questions) {
        const values = formData.getAll(question.id).filter((v): v is string => typeof v === "string").map((v) => v.trim());

        if (question.type === "captcha") continue;

        if (enforceRequired &&question.required && values.every((v) => v === "")) {
            throw new Error(`Missing required answer for question ${question.id}`);
        }

        const value = values[0] ?? "";

        switch (question.type) {
            case "inputField":
                if (question.inputType === "number" && value && !Number.isFinite(Number(value))) {
                  throw new Error(`Invalid number: ${question.label}`);
                }
                answers[question.id] = value;
                break;

            case "multipleChoice": {
                const allowed = new Set(question.options.map((option) => option.value));
                if (values.some((answer) => !allowed.has(answer))) {
                  throw new Error(`Invalid option: ${question.label}`);
                }
                if (question.mode === "single" && values.length > 1) {
                  throw new Error(`Select one option: ${question.label}`);
                }
                answers[question.id] = question.mode === "multiple" ? values : value;
                break;
            }

            case "dropdown":
                if (value && !question.options.some((option) => option.value === value)) {
                  throw new Error(`Invalid option: ${question.label}`);
                }
                answers[question.id] = value;
                break;

            case "linearScale": {
                const score = Number(value);
                if (value && (!Number.isInteger(score) || score < question.min || score > question.max)) {
                  throw new Error(`Invalid scale value: ${question.label}`);
                }
                answers[question.id] = value;
                break;
            }
        }
    }

    return answers;
}

async function verifyHCaptcha(token: string): Promise<boolean> {
    const secret = process.env.HCAPTCHA_SECRET;
    const sitekey = process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY;

    if (!token || !secret || !sitekey) return false;

    const response = await fetch("https://api.hcaptcha.com/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret, response: token, sitekey }),
        signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) return false;

    const result: { success?: boolean } = await response.json();
    return result.success === true;
}

export type SaveSectionState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  captchaError?: boolean;
}

export async function saveSection(
    sectionId: string,
    _previousState: SaveSectionState,
    formData: FormData,
): Promise<SaveSectionState> {
    if (!isSectionId(sectionId)) {
        return { error: "Invalid section ID" };
    }

    const session = await auth();
    const identity = getCensusIdentity(session);

    if (!identity) {
        redirect("/sign-in");
        return { error: "Please sign in again." };
    }

    const rawDirection = String(formData.get("direction") ?? "");
    const isJump = rawDirection.startsWith("jump:");
    const jumpTarget = isJump
        ? rawDirection.slice("jump:".length)
        : undefined;
    const direction = isJump ? "jump" : rawDirection;
    const jumpTargetId: SectionId | undefined =
        isJump && jumpTarget && isSectionId(jumpTarget)
            ? jumpTarget
            : undefined;
    
    if (isJump && !jumpTargetId) {
        return { error: "Invalid jump target" };
    }

    if (
        (!isJump &&
            direction !== "previous" &&
            direction !== "next" &&
            direction !== "submit") ||
        (isJump &&
            (!jumpTarget || !isSectionId(jumpTarget)))
    ) {
        return { error: "Invalid navigation direction" };
    }

    const year = Number(process.env.CENSUS_YEAR);

    if (!Number.isInteger(year)) {
        throw new Error("CENSUS_YEAR is not set or invalid");
    }

    const activeYear = await pool.query(
        `SELECT EXISTS (
            SELECT 1
            FROM census_forms
            WHERE census_year = $1
                AND closes_at > now()
        ) AS open`,
        [year],
    );

    if (!activeYear.rows[0]?.open) {
        return { error: "The census submission period is closed." };
    }

    const existing = await pool.query(
        `SELECT answers, status
        FROM census_submissions
        WHERE census_identity = $1
            AND census_year = $2`,
        [identity, year],
    );

    if (existing.rows[0]?.status === "submitted") {
        redirect("/census/history");
        return {};
    }

    const sectionIndex = sectionIds.indexOf(sectionId);
    let jumpTargetIndex = -1;

    if (isJump && jumpTargetId) {
        jumpTargetIndex = sectionIds.indexOf(jumpTargetId);

        if (jumpTargetIndex >= sectionIndex) {
            return { error: "You can only jump back to previous sections." };
        }
    }

    const isFinalSubmit =
        sectionId === "submission" &&
        direction === "submit";

    if (direction === "submit" && !isFinalSubmit) {
        return { error: "Only the final section can submit the census" };
    }

    // Back and backward jumps save partial answers; Next and Submit are strict.
    const shouldValidateRequired =
        direction === "next" ||
        direction === "submit";

    let answers: StoredAnswers;

    try {
        const section = await loadSection(sectionId);
        answers = validateSectionAnswers(
            section,
            formData,
            shouldValidateRequired,
        );
    } catch (error) {
        return {
            error:
                error instanceof Error
                    ? error.message
                    : "Please check your answers.",
        };
    }

    const existingAnswers =
        existing.rows[0]?.answers &&
        typeof existing.rows[0].answers === "object"
            ? existing.rows[0].answers as StoredAnswers
            : {};

    const mergedAnswers = { ...existingAnswers, ...answers };

    if (isJump && jumpTargetId) {
        try {
            const target = await loadSection(jumpTargetId);

            for (const question of target.questions) {
                if (!question.required) continue;

                const answer = mergedAnswers[question.id];

                const complete = Array.isArray(answer)
                    ? answer.some((value) => value.trim() !== "")
                    : typeof answer === "string" && answer.trim() !== "";

                if (!complete) {
                    return {
                        error: `Required answer missing: ${question.label}`,
                    };
                }
            }
        } catch (error) {
            return {
                error:
                    error instanceof Error
                        ? error.message
                        : "Invalid jump target.",
            };
        }
    }

    if (isFinalSubmit) {
        try {
            for (const id of sectionIds) {
                const section = await loadSection(id);

                for (const question of section.questions) {
                    if (!question.required) continue;

                    const answer = mergedAnswers[question.id];

                    const complete = Array.isArray(answer)
                        ? answer.some((value) => value.trim() !== "")
                        : typeof answer === "string" &&
                            answer.trim() !== "";

                    if (!complete) {
                        return {
                            error: `Required answer missing: ${question.label}`,
                        };
                    }
                }
            }
        } catch (error) {
            return {
                error:
                    error instanceof Error
                        ? error.message
                        : "Please complete the required questions.",
            };
        }

        const token = String(
            formData.get("h-captcha-response") ?? "",
        ).trim();

        if (!token) {
            return {
                captchaError: true,
                error: "Please complete the CAPTCHA challenge.",
            };
        }

        if (!await verifyHCaptcha(token)) {
            return {
                captchaError: true,
                error: "CAPTCHA verification failed. Please try again.",
            };
        }
    }

    const result = await pool.query(
        `INSERT INTO census_submissions
        (census_identity, census_year, answers, status, submitted_at)
        VALUES ($1, $2, $3::jsonb, $4,
            CASE WHEN $4 = 'submitted' THEN now() ELSE NULL END)
        ON CONFLICT (census_identity, census_year) DO UPDATE
        SET answers = census_submissions.answers || EXCLUDED.answers,
            status = EXCLUDED.status,
            updated_at = now(),
            submitted_at = EXCLUDED.submitted_at
        WHERE census_submissions.status = 'draft'
        RETURNING status`,
        [
            identity,
            year,
            JSON.stringify(answers),
            isFinalSubmit ? "submitted" : "draft",
        ],
    );

    if (result.rowCount === 0) {
        redirect("/census/history?notice=already-submitted");
        return {};
    }

    if (isFinalSubmit) {
        redirect("/census/thank-you");
        return {};
    }

    if (isJump && jumpTarget) {
        redirect(`/census/${jumpTarget}`);
        return {};
    }

    const targetIndex =
        direction === "next"
            ? sectionIndex + 1
            : sectionIndex - 1;

    redirect(`/census/${sectionIds[targetIndex] ?? sectionId}`);
    return {};
}

export async function modifySubmission(year: number) {
  const session = await auth();
  const identity = getCensusIdentity(session);

  if (!identity) {
    redirect("/");
  }

  const result = await pool.query(
    `UPDATE census_submissions
     SET status = 'draft',
         submitted_at = NULL,
         updated_at = now()
     WHERE census_identity = $1
       AND census_year = $2
       AND status = 'submitted'
       AND EXISTS (
         SELECT 1
         FROM census_forms
         WHERE census_year = $2
           AND closes_at > now()
       )
     RETURNING census_year`,
    [identity, year],
  );

  if (result.rowCount === 0) {
    throw new Error(
      "This submission cannot be modified.",
    );
  }

  redirect("/census/introduction?notice=modified");
}

export async function deleteSubmission(year: number) {
  const session = await auth();
  const identity = getCensusIdentity(session);

  if (!identity) {
    redirect("/");
  }

  const result = await pool.query(
    `DELETE FROM census_submissions
     WHERE census_identity = $1
       AND census_year = $2
       AND status = 'submitted'
       AND EXISTS (
         SELECT 1
         FROM census_forms
         WHERE census_year = $2
           AND closes_at > now()
       )`,
    [identity, year],
  );

  if (result.rowCount === 0) {
    throw new Error(
      "This submission cannot be deleted.",
    );
  }

  redirect("/census/history");
}