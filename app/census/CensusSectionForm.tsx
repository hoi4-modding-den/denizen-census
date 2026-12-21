"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  Alert,
  Button,
  IconButton,
  Stack,
} from "@mui/material";
import ArrowBackIos from "@mui/icons-material/ArrowBackIos";
import ArrowForwardIos from "@mui/icons-material/ArrowForwardIos";
import FormSection from "@/app/components/formSection";
import type { FormQuestion } from "@/app/components/formSection";
import {
  saveSection,
  type SaveSectionState,
} from "./actions";

type Props = {
  sectionId: string;
  questions: FormQuestion[];
  initialAnswers: Record<string, string | string[]>;
  previous?: string;
  next?: string;
};

export default function CensusSectionForm({
  sectionId,
  questions,
  initialAnswers,
  previous,
  next,
}: Props) {
  const [state, formAction] = useActionState<
    SaveSectionState,
    FormData
  >(saveSection.bind(null, sectionId), {});

  return (
    <form action={formAction}>
      <Stack spacing={3}>
        {state.error && (
          <Alert severity="error">{state.error}</Alert>
        )}

        <FormSection
          key={`${sectionId}:${JSON.stringify(initialAnswers)}:${state.captchaError ? "captcha-error" : "captcha-ready"}`}
          questions={questions}
          initialAnswers={initialAnswers}
        />

        {state.error && (
            <Alert severity="error" role="alert" aria-live="assertive">
                {state.error}
            </Alert>
        )}

        <SubmitControls previous={previous} next={next} />
      </Stack>
    </form>
  );
}

function SubmitControls({
  previous,
  next,
}: {
  previous?: string;
  next?: string;
}) {
  const { pending } = useFormStatus();

  return (
    <Stack
      direction="row"
      sx={{ justifyContent: "space-between", mt: 3 }}
    >
      {previous ? (
        <IconButton
          aria-label="Return to previous section"
          size="small"
          type="submit"
          name="direction"
          value="previous"
          disabled={pending}
        >
          <ArrowBackIos fontSize="inherit" />
        </IconButton>
      ) : (
        <span />
      )}

      {next ? (
        <IconButton
          aria-label="Proceed to next section"
          size="small"
          type="submit"
          name="direction"
          value="next"
          disabled={pending}
        >
          <ArrowForwardIos fontSize="inherit" />
        </IconButton>
      ) : (
        <Button
          type="submit"
          name="direction"
          value="submit"
          variant="contained"
          disabled={pending}
        >
          {pending ? "Submitting..." : "Submit census"}
        </Button>
      )}
    </Stack>
  );
}