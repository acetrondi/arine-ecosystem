export type QuestionType = 'slider' | 'single' | 'multiple' | 'yes-no' | 'number' | 'text'

export interface BaseQuestion {
  id: string
  type: QuestionType
  question: string
  required?: boolean
}

export interface SliderQuestion extends BaseQuestion {
  type: 'slider'
  min: number
  max: number
  step: number
  defaultValue: number
  prefix?: string
  suffix?: string
  formatValue?: (v: number) => string
  minLabel?: string
  midLabel?: string
  maxLabel?: string
}

export interface SingleQuestion extends BaseQuestion {
  type: 'single'
  options: string[]
}

export interface MultipleQuestion extends BaseQuestion {
  type: 'multiple'
  options: string[]
  minSelect?: number
  maxSelect?: number
}

export interface YesNoQuestion extends BaseQuestion {
  type: 'yes-no'
  yesLabel?: string
  noLabel?: string
}

export interface NumberQuestion extends BaseQuestion {
  type: 'number'
  prefix?: string
  suffix?: string
  placeholder?: string
  min?: number
  max?: number
}

export interface TextQuestion extends BaseQuestion {
  type: 'text'
  placeholder?: string
  minLength?: number
  maxLength?: number
}

export type Question =
  | SliderQuestion
  | SingleQuestion
  | MultipleQuestion
  | YesNoQuestion
  | NumberQuestion
  | TextQuestion

export type QuestionAnswer = string | number | string[] | boolean | null

export enum ResearchPath {
  IDEA = 'IDEA',
  NICHE = 'NICHE'
}

export enum SessionStatus {
  PENDING = 'PENDING',
  QUESTIONING = 'QUESTIONING',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}
