/**
 * What a quiz mode consists of. The round around it (progress, result, next question, score) is the same for all.
 */
import type { ComponentType } from 'react';
import type { QuestionSource } from '../engine/mode.ts';
import type { Question, Round } from '../engine/round.ts';

/** Ids of the finished modes, used in the address. */
export type QuizModeId = 'name-region' | 'find-region' | 'hidden-labels' | 'by-function' | 'lessons';

/** What a mode's parts are given while a question is on screen. */
export interface QuestionProps {
  question: Question;
  /** The chosen option, or null while the question is open. */
  chosen: string | null;
  /** Answers with one of the question's options. Only the first answer counts. */
  onAnswer: (option: string) => void;
  /** True once the visitor asked to see the solution. An answered question is always revealed. */
  revealed: boolean;
  /** Shows the solution before the answer, for modes in which the visitors judge themselves. */
  onReveal: () => void;
}

/** One quiz mode. Its texts are `quiz.mode.<id>.title`, `.text`, `.total` and `.known`. */
export interface QuizMode {
  id: QuizModeId;
  source: QuestionSource;
  Icon: ComponentType;
  /** A picture that fills the stage beside (or above) the question. A mode with a stage needs 3D graphics. */
  Stage?: ComponentType<QuestionProps>;
  /** True when the stage also holds the controls to answer with, and so needs more room on phones. */
  answersOnStage?: boolean;
  /** True when a large picture must stay in view on phones, also below the explanation. */
  largeStage?: boolean;
  /** True when the visitors judge their own answers, so the texts speak of remembering instead of being right. */
  selfGraded?: boolean;
  /** The question itself, as plain text inside a heading. */
  Prompt: ComponentType<{ question: Question }>;
  /** The controls to answer with, unless the answer is given on the stage. */
  Answers?: ComponentType<QuestionProps>;
  /** Shown after answering, with the chosen option. Left out when `Answers` explains the solution itself. */
  Explanation?: ComponentType<{ question: Question; chosen: string }>;
  /** Further links below the explanation, such as sources. */
  Sources?: ComponentType<{ question: Question }>;
  /** Settings of the mode, shown above the question and above the result. */
  Settings?: ComponentType<{ round: Round }>;
  /** The link to learn more after an answer. Left out by modes about regions: they link to the region. */
  LearnMore?: ComponentType<{ question: Question }>;
  /** The links to what was missed, as list items for the result. Left out by modes about regions, like `LearnMore`. */
  Missed?: ComponentType<{ round: Round }>;
}
