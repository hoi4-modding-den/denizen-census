'use client';

import { useRef, useState } from "react";
import {
    Autocomplete,
    Box,
    Checkbox,
    FormControl,
    FormControlLabel,
    FormHelperText,
    FormLabel,
    IconButton,
    Radio,
    RadioGroup,
    Popover,
    Stack,
    TextField,
    Tooltip,
} from "@mui/material";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import FormatBoldIcon from "@mui/icons-material/FormatBold";
import FormatItalicIcon from "@mui/icons-material/FormatItalic";
import FormatListBulletedIcon from "@mui/icons-material/FormatListBulleted";
import StrikethroughSIcon from "@mui/icons-material/StrikethroughS";
import MarkdownContent from "./MarkdownContent";

import type { CaptchaQuestion } from "./formTypes/captcha";
import type { DropdownQuestion } from "./formTypes/dropdown";
import type { InputFieldQuestion } from "./formTypes/inputField";
import type { LinearScaleQuestion } from "./formTypes/linearScale";
import type { MultipleChoiceQuestion } from "./formTypes/multipleChoice";
import type { ChoiceOption } from "./formTypes/base";

export type FormQuestion =
  | InputFieldQuestion
  | MultipleChoiceQuestion
  | LinearScaleQuestion
  | DropdownQuestion
  | CaptchaQuestion;

type SavedAnswers = Record<string, string | string[]>;

function MarkdownTextField({
    question,
    initialValue,
    labelId,
    helperId,
    onValueChange,
}: {
    question: InputFieldQuestion;
    initialValue: string;
    labelId: string;
    helperId?: string;
    onValueChange?: (value: string) => void;
}) {
    const [value, setValue] = useState(initialValue);
    const [toolbarOpen, setToolbarOpen] = useState(false);
    const [anchorPosition, setAnchorPosition] = useState({ top: 0, left: 0 });
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const selectionRef = useRef({ start: 0, end: 0 });

    function getSelectionRect(input: HTMLTextAreaElement, start: number, end: number) {
        const computedStyle = window.getComputedStyle(input);
        const inputRect = input.getBoundingClientRect();
        const mirror = document.createElement("div");
        const copiedStyles = [
            "borderBottomWidth",
            "borderLeftWidth",
            "borderRightWidth",
            "borderTopWidth",
            "boxSizing",
            "fontFamily",
            "fontSize",
            "fontStyle",
            "fontWeight",
            "letterSpacing",
            "lineHeight",
            "paddingBottom",
            "paddingLeft",
            "paddingRight",
            "paddingTop",
            "tabSize",
            "textIndent",
            "textTransform",
            "wordSpacing",
        ];

        for (const styleName of copiedStyles) {
            const cssName = styleName.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
            mirror.style.setProperty(cssName, computedStyle.getPropertyValue(cssName));
        }

        mirror.style.position = "fixed";
        mirror.style.left = `${inputRect.left - input.scrollLeft}px`;
        mirror.style.top = `${inputRect.top - input.scrollTop}px`;
        mirror.style.width = `${inputRect.width}px`;
        mirror.style.height = "auto";
        mirror.style.minHeight = "0";
        mirror.style.display = "block";
        mirror.style.whiteSpace = "pre-wrap";
        mirror.style.overflowWrap = "break-word";
        mirror.style.visibility = "hidden";
        mirror.style.pointerEvents = "none";

        const textNode = document.createTextNode(input.value);
        mirror.appendChild(textNode);
        document.body.appendChild(mirror);

        const range = document.createRange();
        range.setStart(textNode, start);
        range.setEnd(textNode, end);
        const rect = range.getBoundingClientRect();
        const selectionRect = {
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
        };

        mirror.remove();
        return selectionRect;
    }

    function handleSelect(event: React.SyntheticEvent<HTMLDivElement>) {
        const input = event.target as HTMLTextAreaElement;
        if (input.tagName !== "TEXTAREA") return;
        const { selectionStart, selectionEnd } = input;
        selectionRef.current = { start: selectionStart, end: selectionEnd };
        if (selectionStart !== selectionEnd) {
            const rect = getSelectionRect(input, selectionStart, selectionEnd);
            setAnchorPosition({ top: rect.top, left: rect.left + rect.width / 2 });
        }
        setToolbarOpen(selectionStart !== selectionEnd);
    }

    function applyFormat(format: "bold" | "italic" | "strikethrough" | "list") {
        const input = inputRef.current;
        if (!input) return;

        const { start, end } = selectionRef.current;
        const selectedText = value.slice(start, end);
        let replacement: string;
        let selectionStart: number;
        let selectionEnd: number;

        if (format === "list") {
            replacement = selectedText
                .split("\n")
                .map((line) => `- ${line}`)
                .join("\n");
            selectionStart = start;
            selectionEnd = start + replacement.length;
        } else {
            const marker = format === "bold" ? "**" : format === "italic" ? "*" : "~~";
            replacement = `${marker}${selectedText}${marker}`;
            selectionStart = start + marker.length;
            selectionEnd = selectionStart + selectedText.length;
        }

        const updatedValue = `${value.slice(0, start)}${replacement}${value.slice(end)}`;
        setValue(updatedValue);
        onValueChange?.(updatedValue);
        setToolbarOpen(false);

        requestAnimationFrame(() => {
            input.focus();
            input.setSelectionRange(selectionStart, selectionEnd);
        });
    }

    return (
        <>
            <TextField
                id={question.id}
                name={question.id}
                type="text"
                placeholder={question.placeholder}
                required={question.required}
                value={value}
                onChange={(event) => setValue(event.target.value)}
                onSelect={handleSelect}
                inputRef={inputRef}
                multiline
                minRows={3}
                aria-labelledby={labelId}
                aria-describedby={helperId}
                fullWidth
            />
            <Popover
                open={toolbarOpen}
                anchorReference="anchorPosition"
                anchorPosition={anchorPosition}
                onClose={() => setToolbarOpen(false)}
                anchorOrigin={{ vertical: "top", horizontal: "center" }}
                transformOrigin={{ vertical: "bottom", horizontal: "center" }}
                disableAutoFocus
                disableEnforceFocus
                slotProps={{ paper: { role: "toolbar", "aria-label": "Markdown formatting" } }}
            >
                <Stack
                    direction="row"
                    sx={{ p: 0.5 }}
                    onMouseDown={(event) => event.preventDefault()}
                >
                    <Tooltip title="Bold">
                        <IconButton aria-label="Bold" size="small" onClick={() => applyFormat("bold")}>
                            <FormatBoldIcon />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Italic">
                        <IconButton aria-label="Italic" size="small" onClick={() => applyFormat("italic")}>
                            <FormatItalicIcon />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Strikethrough">
                        <IconButton aria-label="Strikethrough" size="small" onClick={() => applyFormat("strikethrough")}>
                            <StrikethroughSIcon />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Bulleted list">
                        <IconButton aria-label="Bulleted list" size="small" onClick={() => applyFormat("list")}>
                            <FormatListBulletedIcon />
                        </IconButton>
                    </Tooltip>
                </Stack>
            </Popover>
        </>
    );
}

function SearchableDropdown({question, initialValue,}: {question: DropdownQuestion, initialValue?: string}) {
    const initialOption = question.options.find((option) => option.value === initialValue) ?? null;
    const [selected, setSelected ] = useState<ChoiceOption | null>(initialOption);
    const [inputValue, setInputValue] = useState<string>(initialOption?.label ?? "");
    const isCountry = question.id === "country";
    const labelId = `${question.id}-label`;

    return (
        <Stack spacing={1}>
            <FormLabel id={labelId}>{question.label}</FormLabel>
            <Autocomplete<ChoiceOption>
                fullWidth
                options={question.options}
                value={selected}
                inputValue={inputValue}
                onChange={(_, option) => {
                    setSelected(option);
                    setInputValue(option?.label ?? "");
                }}
                onInputChange={(_, value, reason) => {
                    if (reason === "input" || reason === "clear") {
                        setInputValue(value);
                    }
                }}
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
                        helperText={question.helperText}
                        required={question.required}
                        slotProps={{
                        ...params.slotProps,
                        htmlInput: {
                            ...params.slotProps.htmlInput,
                            "aria-labelledby": labelId,
                        },
                        }}
                    />
                )}
            />
            <input
                type="hidden"
                name={question.id}
                value={selected?.value ?? ""}
            />
        </Stack>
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

function renderQuestion(
    question: FormQuestion,
    initalAnswers: SavedAnswers = {},
    captchaError = false,
    skipCaptcha = false,
    onAnswerChange?: (questionId: string, value: string) => void,
) {
    const indentLevel = 3
    
    switch (question.type) {
    case "inputField":
        const isText = !question.inputType || question.inputType === "text";
        const labelId = `${question.id}-label`;
        const helperId = `${question.id}-helper`;
      return (
        <Stack spacing={1}>
            <MarkdownContent id={labelId} text={question.label} />
            {isText ? (
                <MarkdownTextField
                    question={question}
                    initialValue={initalAnswers[question.id] as string | undefined ?? ""}
                    labelId={labelId}
                    helperId={question.helperText ? helperId : undefined}
                    onValueChange={(value) => onAnswerChange?.(question.id, value)}
                />
            ) : (
                <TextField
                    id={question.id}
                    name={question.id}
                    type={question.inputType ?? "text"}
                    placeholder={question.placeholder}
                    required={question.required}
                    defaultValue={initalAnswers[question.id] as string | undefined}
                    aria-labelledby={labelId}
                    aria-describedby={question.helperText ? helperId : undefined}
                    fullWidth
                />
            )}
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
                key={`${question.id}:${JSON.stringify(initalAnswers[question.id] ?? null)}`}
                name={question.id}
                defaultValue={
                    typeof initalAnswers[question.id] === "string"
                    ? initalAnswers[question.id]
                    : undefined
                }
                sx={{ pl: indentLevel }}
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
            <Stack sx={{pl: indentLevel}}>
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
                key={`${question.id}:${JSON.stringify(initalAnswers[question.id] ?? null)}`}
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
        if (skipCaptcha) return null;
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
    skipCaptcha?: boolean;
    onAnswerChange?: (questionId: string, value: string) => void;
};

export default function FormSection({ questions, initialAnswers, captchaError = false, skipCaptcha = false, onAnswerChange }: FormSectionProps) {
    return (
        <Stack component="section" spacing={3} sx={{ width: "100%" }}>
            {questions.map((question, index) => {
                const numberedQuestion = {
                    ...question,
                    label: `${index + 1}. ${question.label}`,
                };
                
                return (
                    <Box 
                        key={question.id}
                    >
                        {
                            renderQuestion(numberedQuestion, initialAnswers, captchaError, skipCaptcha, onAnswerChange)
                        }
                    </Box>
                );
            })}
        </Stack>
    )
}