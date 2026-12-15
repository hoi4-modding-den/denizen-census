import type { CaptchaQuestion } from "./components/formTypes/captcha";
import type { DropdownQuestion } from "./components/formTypes/dropdown";
import type { InputFieldQuestion } from "./components/formTypes/inputField";
import type { LinearScaleQuestion } from "./components/formTypes/linearScale";
import type { MultipleChoiceQuestion } from "./components/formTypes/multipleChoice";

export type FormQuestion =
  | InputFieldQuestion
  | MultipleChoiceQuestion
  | LinearScaleQuestion
  | DropdownQuestion
  | CaptchaQuestion;



export interface FormSection {
    sectionId: string;
    sectionTitle: string;
    sectionDescription?: string;
    formQuestions: FormQuestion[];
}

export interface Form {
    $schema: string;
    title: string;
    formSections: FormSection[];
}