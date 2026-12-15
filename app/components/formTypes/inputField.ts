import type { QuestionBase } from "./base";

export type InputFieldQuestion = QuestionBase & {
  type: "inputField";
  inputType?: "text" | "email" | "number" | "tel";
  placeholder?: string;
};