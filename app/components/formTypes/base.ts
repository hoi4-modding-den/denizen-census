export interface QuestionBase {
  id: string;
  label: string;
  required?: boolean;
  helperText?: string;
}

export interface ChoiceOption {
  value: string;
  label: string;
  group?: string;
}