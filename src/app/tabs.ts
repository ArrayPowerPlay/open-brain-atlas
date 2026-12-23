/**
 * The five tabs of the site, in navigation order.
 */
import type { ComponentType } from 'react';
import { BrainIcon, FactsIcon, LessonsIcon, QuizIcon, ResourcesIcon } from '../components/icons.tsx';
import type { TabId } from '../router/routes.ts';

/** One entry of the main navigation. Its labels are the texts `nav.<id>` and `nav.<id>.short`. */
interface Tab {
  id: TabId;
  Icon: ComponentType;
}

export const TABS: readonly Tab[] = [
  { id: 'brain', Icon: BrainIcon },
  { id: 'lessons', Icon: LessonsIcon },
  { id: 'quiz', Icon: QuizIcon },
  { id: 'facts', Icon: FactsIcon },
  { id: 'resources', Icon: ResourcesIcon },
];
