"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import {
  Alert,
  Box,
  Button,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import ArrowBackIos from "@mui/icons-material/ArrowBackIos";
import ArrowForwardIos from "@mui/icons-material/ArrowForwardIos";
import FormSection from "@/app/components/formSection";
import type { FormQuestion } from "@/app/components/formSection";
import {
  saveSection,
  type SaveSectionState,
} from "./actions";
import CensusStepper, { type CensusStop } from "./CensusStepper";

type Props = {
	sectionId: string;
	questions: FormQuestion[];
	initialAnswers: Record<string, string | string[]>;
	previous?: string;
	next?: string;
	localMode?: boolean;
	steps: CensusStop[];
	activeStep: number;
	sectionTitle: string;
	sectionDescription?: string;
};

const localDraftKey = "den-census-local-draft";
type StoredAnswers = Record<string, string | string[]>;

function readFormAnswers(form: HTMLFormElement, questions: FormQuestion[]): StoredAnswers {
	const formData = new FormData(form);
	const answers: StoredAnswers = {};

	for (const question of questions) {
		if (question.type === "captcha") continue;
		const values = formData
			.getAll(question.id)
			.filter((value): value is string => typeof value === "string")
			.map((value) => value.trim());

		answers[question.id] = question.type === "multipleChoice" && question.mode === "multiple"
			? values
			: values[0] ?? "";
  	}

  	return answers;
}

export default function CensusSectionForm(props: Props) {
	const {
		sectionId,
		questions,
		initialAnswers,
		previous,
		next,
		localMode = false,
		steps,
		activeStep,
		sectionTitle,
		sectionDescription,
	} = props;
	const router = useRouter();
	const [state, formAction] = useActionState<
		SaveSectionState,
		FormData
	>(saveSection.bind(null, sectionId), {});
	const [localAnswers, setLocalAnswers] = useState<StoredAnswers>(initialAnswers);
	const [localStorageLoaded, setLocalStorageLoaded] = useState(!localMode);
	const formRef = useRef<HTMLFormElement>(null);

	useEffect(() => {
		if (!localMode) return;

		let savedAnswers = initialAnswers;
		try {
			const saved = window.localStorage.getItem(localDraftKey);
			if (saved) {
				const parsed: unknown = JSON.parse(saved);
				if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
					savedAnswers = parsed as StoredAnswers;
				}
			}
		} catch {
			window.localStorage.removeItem(localDraftKey);
		}

		startTransition(() => {
			setLocalAnswers(savedAnswers);
			setLocalStorageLoaded(true);
		});
	}, [initialAnswers, localMode]);

	function persistLocalAnswers(form: HTMLFormElement): StoredAnswers {
		const updated = { ...localAnswers, ...readFormAnswers(form, questions) };
		window.localStorage.setItem(localDraftKey, JSON.stringify(updated));
		setLocalAnswers(updated);
		return updated;
	}

	function handleLocalChange(event: FormEvent<HTMLFormElement>) {
		persistLocalAnswers(event.currentTarget);
	}

	function handleFormattedAnswerChange(questionId: string, value: string) {
		if (!localMode || !formRef.current) return;

		const updated = {
			...localAnswers,
			...readFormAnswers(formRef.current, questions),
			[questionId]: value,
		};
		setLocalAnswers(updated);
		window.localStorage.setItem(localDraftKey, JSON.stringify(updated));
	}

	function handleLocalSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		
		
		const updatedAnswers = persistLocalAnswers(event.currentTarget);
		const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
		const value = submitter?.value ?? "";

		if (value.startsWith("jump:")) {
			const targetId = value.slice("jump:".length);
			const target = steps.find((step) => step.id === targetId);
			const targetIndex = steps.findIndex((step) => step.id === targetId);

			const complete = target?.requiredQuestionIds.every((id) => {
				const answer = localAnswers[id];

				return Array.isArray(answer)
					? answer.some((val) => val.trim() !== "")
					: typeof answer === "string" && answer.trim() !== "";
			});

			if (target && targetIndex < activeStep && complete) {
				router.push(`/census/${targetId}`);
			}

			return;
		}

		if (submitter?.value === "previous" && previous) router.push(`/census/${previous}`);

		if (submitter?.value === "next" && next) router.push(`/census/${next}`);

		if (submitter?.value === "submit" && sectionId === "submission") {
			router.push("/census/thank-you");
		}
	}

	const completionAnswers = localMode ? localAnswers : initialAnswers;
	const stepsWithCompletion = steps.map((step) => ({
		...step,
		complete: step.requiredQuestionIds.every((id) => {
			const answer = completionAnswers[id];
			return Array.isArray(answer) 
				? answer.some((val) => val.trim() !== "") 
				: typeof answer === "string" && answer.trim() !== "";
		})
	}));

	return (
		<form
			ref={formRef}
			noValidate
			action={localMode ? undefined : formAction}
			onChange={localMode ? handleLocalChange : undefined}
			onSubmit={localMode ? handleLocalSubmit : undefined}
		>
			<Stack spacing={3}>
				{state.error && (
					<Alert severity="error">{state.error}</Alert>
				)}

				<CensusStepper steps={stepsWithCompletion} activeStep={activeStep} />

				<Box component="header">
					<Typography variant="overline">
						Step {activeStep + 1} of {steps.length}
					</Typography>

					<Typography component="h1" variant="h4">
						{sectionTitle}
					</Typography>

					{sectionDescription && (
						<Typography color="text.secondary" sx={{ whiteSpace: "pre-line", mt: 1 }}>
							{sectionDescription}
						</Typography>
					)}
				</Box>

				<FormSection
					key={localMode
						? `${sectionId}:${localStorageLoaded}`
						: `${sectionId}:${JSON.stringify(initialAnswers)}:${state.captchaError ? "captcha-error" : "captcha-ready"}`}
					questions={questions}
					initialAnswers={localMode ? localAnswers : initialAnswers}
					skipCaptcha={localMode}
					onAnswerChange={handleFormattedAnswerChange}
				/>

				{state.error && (
					<Alert severity="error" role="alert" aria-live="assertive">
						{state.error}
					</Alert>
				)}

				<SubmitControls
					previous={previous}
					next={next}
					disabled={localMode && !localStorageLoaded}
				/>
			</Stack>
		</form>
	);
}

function SubmitControls({
  previous,
  next,
  disabled = false,
}: {
  previous?: string;
  next?: string;
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();

  return (
    <Stack
      direction="row"
      sx={{ justifyContent: "space-between", mt: 3 }}
    >
		{previous ? (
			<Button
				aria-label="Return to previous section"
				size="small"
				type="submit"
				name="direction"
				value="previous"
				variant="outlined"
				disabled={pending || disabled}
				sx={{
					position: "relative",
					overflow: "hidden",

					"&::before": {
						content: '""',
						position: "absolute",
						right: "24px",
						top: "50%",
						width: 12,
						height: 12,
						borderTop: "2px solid currentColor",
						borderRight: "2px solid currentColor",
						transform: "translateY(-50%) rotate(225deg)",
						opacity: 0,
					},

					"&:hover::before": {
						animation: "navChevronBack 650ms ease-in-out",
					},

					"@keyframes navChevronBack": {
						"0%": {
							right: "-24px",
							opacity: 0,
						},
						"15%": {
							opacity: 0.7,
						},
						"85%": {
							opacity: 0.7,
						},
						"100%": {
							right: "calc(100% + 24px)",
							opacity: 0,
						},
					},
				}}
			>
				<ArrowBackIos
					className="nav-arrow-back"
					fontSize="inherit"
					sx={{ mr: 0.5 }}
				/>
				Back
			</Button>
			) : (
			<span />
		)}

		{next ? (
			<Button
				aria-label="Proceed to next section"
				size="small"
				type="submit"
				name="direction"
				value="next"
				variant="contained"
				disabled={pending || disabled}
				sx={{
					borderRadius: 15,
					"&::before": {
						content: '""',
						position: "absolute",
						left: "-24px",
						top: "50%",
						width: 12,
						height: 12,
						borderTop: "2px solid currentColor",
						borderRight: "2px solid currentColor",
						transform: "translateY(-50%) rotate(45deg)",
						opacity: 0,
						},

					"&:hover::before": {
						animation: "navChevronNext 650ms ease-in-out",
					},

					"@keyframes navChevronNext": {
						"0%": {
							left: "-24px",
							opacity: 0,
						},
						"15%": {
							opacity: 0.7,
						},
						"85%": {
							opacity: 0.7,
						},
						"100%": {
							left: "calc(100% + 24px)",
							opacity: 0,
						},
					},

					"@media (prefers-reduced-motion: reduce)": {
						"& .nav-arrow-next": {
						transition: "none",
						},
					},
				}}
			>
				Next
				<ArrowForwardIos
					className="nav-arrow-next"
					fontSize="inherit"
					sx={{ ml: 0.5 }}
				/>
			</Button>
		) : (
			<Button
				type="submit"
				name="direction"
				value="submit"
				variant="contained"
				disabled={pending || disabled}
			>
				{pending ? "Submitting..." : "Submit census"}
			</Button>
		)}
	</Stack>
  );
}