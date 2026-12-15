import type { ChoiceOption, QuestionBase } from "./base";

export type DropdownQuestion = QuestionBase & {
  type: "dropdown";
  options: ChoiceOption[];
};