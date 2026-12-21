'use client';

import { useState, } from "react";
import {
    Autocomplete,
    Box,
    Checkbox,
    FormControl,
    FormControlLabel,
    FormHelperText,
    FormLabel,
    MenuItem,
    Radio,
    RadioGroup,
    Select,
    Stack,
    TextField,
} from "@mui/material";

import showdown from "showdown";
import DOMPurify from "isomorphic-dompurify";
import HCaptcha from "@hcaptcha/react-hcaptcha";

import type { CaptchaQuestion } from "./formTypes/captcha";
import type { DropdownQuestion } from "./formTypes/dropdown";
import type { InputFieldQuestion } from "./formTypes/inputField";
import type { LinearScaleQuestion } from "./formTypes/linearScale";
import type { MultipleChoiceQuestion } from "./formTypes/multipleChoice";
import type { ChoiceOption } from "./formTypes/base";

const converter = new showdown.Converter({
    tables: true,
    tasklists: true,
    simpleLineBreaks: true,
    strikethrough: true,
    openLinksInNewWindow: true,
    ghCodeBlocks: true,
});

export type FormQuestion =
  | InputFieldQuestion
  | MultipleChoiceQuestion
  | LinearScaleQuestion
  | DropdownQuestion
  | CaptchaQuestion;

type SavedAnswers = Record<string, string | string[]>;

function MarkdownContent({ id, text }: { id: string; text: string }) {
    const html = DOMPurify.sanitize(converter.makeHtml(text), {
        USE_PROFILES: { html: true },
        ALLOW_DATA_ATTR: false,
    });

    return <Box id={id} dangerouslySetInnerHTML={{ __html: html }} />;
}

function SearchableDropdown({question, initialValue,}: {question: DropdownQuestion, initialValue?: string}) {
    const [selected, setSelected ] = useState(
        question.options.find((option) => option.value === initialValue) ?? null,
    );
    const isCountry = question.id === "country";

    return (
        <>
            <Autocomplete<ChoiceOption>
                fullWidth
                options={question.options}
                value={selected}
                onChange={(_, option) => setSelected(option)}
                getOptionLabel={(option) => option.label}
                isOptionEqualToValue={(option, value) => option.value === value.value}
                groupBy={isCountry ? (option) => option.group ?? "" : undefined}
                filterOptions={(options, { inputValue }) => {
                const query = inputValue.trim().toLocaleLowerCase();
                return options.filter((option) =>
                    `${option.label} ${option.group ?? ""}`
                    .toLocaleLowerCase()
                    .includes(query),
                );
                }}
                renderInput={(params) => (
                <TextField
                    {...params}
                    label={question.label}
                    required={question.required}
                    helperText={question.helperText}
                />
                )}
            />
            <input
                type="hidden"
                name={question.id}
                value={selected?.value ?? ""}
            />
            </>
    )
}

function CaptchaField({question, captchaError,}: {question: CaptchaQuestion, captchaError?: boolean}) {
    const sitekey = process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY;
    if (!sitekey) throw new Error("NEXT_PUBLIC_HCAPTCHA_SITE_KEY is not set");

    const [captchaToken, setCaptchaToken] = useState("");

    return (
        <Stack spacing={1}>
            <FormLabel>{question.label}</FormLabel>
            <HCaptcha
                key={captchaError ? "captcha-error" : "captcha-ready"}
                sitekey={sitekey}
                onVerify={(token) => setCaptchaToken(token)}
                onExpire={() => setCaptchaToken("")}
                onError={() => setCaptchaToken("")}
            />
            <input
                type="hidden"
                name="h-captcha-response"
                value={captchaToken}
            />

            {question.helperText && (
                <FormHelperText>{question.helperText}</FormHelperText>
            )}
        </Stack>
    )
}

function renderQuestion(question: FormQuestion, initalAnswers: SavedAnswers = {}, captchaError = false) {
    switch (question.type) {
    case "inputField":
        const isText = !question.inputType || question.inputType === "text";
        const labelId = `${question.id}-label`;
        const helperId = `${question.id}-helper`;
      return (
        <Stack spacing={1}>
            <MarkdownContent id={labelId} text={question.label} />
            <TextField
                id={question.id}
                name={question.id}
                type={question.inputType ?? "text"}
                placeholder={question.placeholder}
                required={question.required}
                defaultValue={initalAnswers[question.id] as string | undefined}
                multiline={isText}
                minRows={isText ? 3 : undefined}
                aria-labelledby={labelId}
                aria-describedby={question.helperText ? helperId : undefined}
                fullWidth
            />
                {question.helperText && (
                    <MarkdownContent id={helperId} text={question.helperText} />
                )}
        </Stack>
    );

    case "multipleChoice":
      return (
        <FormControl component="fieldset" required={question.required}>
          <FormLabel component="legend">{question.label}</FormLabel>
          {question.mode === "single" ? (
            <RadioGroup
                name={question.id}
                defaultValue={
                    typeof initalAnswers[question.id] === "string"
                    ? initalAnswers[question.id]
                    : undefined
                }
            >
                {question.options.map((option) => (
                    <FormControlLabel
                    key={option.value}
                    value={option.value}
                    label={option.label}
                    control={<Radio />}
                    />
                ))}
                </RadioGroup>
          ) : (
            <Stack>
              {question.options.map((option) => (
                <FormControlLabel
                  key={option.value}
                  value={option.value}
                  label={option.label}
                  control={<Checkbox name={question.id} defaultChecked={(Array.isArray(initalAnswers?.[question.id]) &&
                    (initalAnswers?.[question.id] as string[]).includes(option.value))} />}
                />
              ))}
            </Stack>
          )}
          {question.helperText && (
            <FormHelperText>{question.helperText}</FormHelperText>
          )}
        </FormControl>
      );

    case "linearScale":
      return (
        <FormControl component="fieldset" required={question.required} fullWidth>
            <FormLabel component="legend">{question.label}</FormLabel>
            <RadioGroup
                row
                name={question.id}
                aria-label={question.label}
                defaultValue={
                    typeof initalAnswers[question.id] === "string"
                        ? initalAnswers[question.id]
                        : undefined
                }
                sx={{
                    width: "100%",
                    justifyContent: "center",
                    flexWrap: "wrap",
                }}
            >
                {Array.from(
                    { length: question.max - question.min + 1 },
                    (_, index) => question.min + index,
                ).map((value) => (
                    <FormControlLabel
                        key={value}
                        value={String(value)}
                        label={String(value)}
                        control={<Radio />}
                        defaultChecked={initalAnswers?.[question.id] === String(value)}
                    />
                ))}
            </RadioGroup>
            <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                <FormHelperText>{question.minLabel}</FormHelperText>
                <FormHelperText>{question.maxLabel}</FormHelperText>
            </Stack>
        </FormControl>
    );

    case "dropdown":
        return (
            <SearchableDropdown
            question={question}
            initialValue={
                typeof initalAnswers[question.id] === "string"
                ? (initalAnswers[question.id] as string)
                : undefined
            }
            />
        );

    case "captcha": {
        return (
            <CaptchaField
                question={question}
                captchaError={captchaError}
            />
        )
    }
  }
}

type FormSectionProps = {
    questions: FormQuestion[];
    initialAnswers?: SavedAnswers;
    captchaError?: boolean;
};

export default function FormSection({ questions, initialAnswers, captchaError = false }: FormSectionProps) {
    return (
        <Stack component="section" spacing={3} sx={{ width: "100%" }}>
            {questions.map((question) => (
                <Box key={question.id}>{renderQuestion(question, initialAnswers, captchaError)}</Box>
            ))}
        </Stack>
    )
}