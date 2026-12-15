import type { QuestionBase } from "./base";

export type CaptchaQuestion = QuestionBase & {
  type: "captcha";
  placeholder?: string;
};