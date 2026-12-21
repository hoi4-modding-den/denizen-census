export interface QuestionBase {
  id: string;
  label: string;
  required?: boolean;
  helperText?: string;
  isPast?: boolean;
}

export interface ChoiceOption {
  value: string;
  label: string;
  group?: string;
}