/**
 * What a quiz mode consists of. The round around it (progress, result, next question, score) is the same for all.
 */
import type { ComponentType } from 'react';
import type { QuestionSource } from '../engine/mode.ts';
import type { Question } from '../engine/round.ts';

/** Ids of the finished modes, used in the address. */
export type QuizModeId = 'name-region' | 'find-region' | 'by-function';

/** What a mode's parts are given while a question is on screen. */
export interface QuestionProps {
  question: Question;
  /** The chosen option, or null while the question is open. */
  chosen: string | null;
  /** Answers with one of the question's options. Only the first answer counts. */
  onAnswer: (option: string) => void;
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
  /** The question itself, as plain text inside a heading. */
  Prompt: ComponentType<{ question: Question }>;
  /** The controls to answer with, unless the answer is given on the stage. */
  Answers?: ComponentType<QuestionProps>;
  /** Shown after answering, with the chosen option. */
  Explanation: ComponentType<{ question: Question; chosen: string }>;
  /** Further links below the explanation, such as sources. */
  Sources?: ComponentType<{ question: Question }>;
}
