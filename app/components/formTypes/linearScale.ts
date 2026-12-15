import type { QuestionBase } from "./base";

export type LinearScaleQuestion = QuestionBase & {
  type: "linearScale";
  min: number;
  max: number;
  minLabel?: string;
  maxLabel?: string;
};