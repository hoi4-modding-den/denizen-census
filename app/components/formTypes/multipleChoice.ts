import type { ChoiceOption, QuestionBase } from "./base";

export type MultipleChoiceQuestion = QuestionBase & {
  type: "multipleChoice";
  mode: "single" | "multiple";
  options: ChoiceOption[];
};