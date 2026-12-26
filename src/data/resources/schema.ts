/**
 * Shape of the reading list, and the bilingual labels of its filters. Every list below is in
 * display order: topics in teaching order, levels from easy to deep.
 */
import type { Language, Localized } from '../../i18n/index.ts';

/** One choice of a filter: a stable id and its name in both languages. */
interface Option<Id extends string | number> {
  id: Id;
  label: Localized;
}

/** Subjects, in the order a beginner would read them. They follow the sections of docs/source-links.md. */
export const RESOURCE_TOPICS = [
  { id: 'overview', label: { en: 'Quick overview', vi: 'Tổng quan nhanh' } },
  { id: 'neurons-glia', label: { en: 'Neurons and glia', vi: 'Neuron và tế bào thần kinh đệm' } },
  { id: 'signaling', label: { en: 'How signals travel', vi: 'Tín hiệu truyền đi thế nào' } },
  { id: 'plasticity', label: { en: 'How the brain learns and changes', vi: 'Não học và thay đổi' } },
  { id: 'anatomy', label: { en: 'Brain regions and networks', vi: 'Các vùng não và mạng lưới' } },
  { id: 'neuromodulation-stress', label: { en: 'Brain chemistry and stress', vi: 'Hoá chất trong não và stress' } },
  { id: 'methods', label: { en: 'Research methods and how to judge them', vi: 'Phương pháp và cách đọc nghiên cứu' } },
] as const satisfies readonly Option<string>[];
export type ResourceTopic = (typeof RESOURCE_TOPICS)[number]['id'];

/** Kinds of material. `paper` reports or argues something new; `review` sums up a research field. */
export const RESOURCE_TYPES = [
  { id: 'article', label: { en: 'Article', vi: 'Bài viết' } },
  { id: 'video', label: { en: 'Video lecture', vi: 'Video bài giảng' } },
  { id: 'interactive', label: { en: 'Interactive', vi: 'Mô phỏng' } },
  { id: 'book', label: { en: 'Book chapter', vi: 'Chương sách' } },
  { id: 'encyclopedia', label: { en: 'Encyclopedia', vi: 'Bách khoa toàn thư' } },
  { id: 'review', label: { en: 'Review paper', vi: 'Bài tổng quan khoa học' } },
  { id: 'paper', label: { en: 'Research paper', vi: 'Bài báo khoa học' } },
] as const satisfies readonly Option<string>[];
export type ResourceType = (typeof RESOURCE_TYPES)[number]['id'];

/** How much background a reader needs. */
export const RESOURCE_LEVELS = [
  { id: 1, label: { en: 'Beginner', vi: 'Cơ bản' } },
  { id: 2, label: { en: 'Intermediate', vi: 'Trung bình' } },
  { id: 3, label: { en: 'In depth', vi: 'Chuyên sâu' } },
] as const satisfies readonly Option<number>[];
export type ResourceLevel = (typeof RESOURCE_LEVELS)[number]['id'];

/** What a reader can open at the link without paying. */
export const RESOURCE_ACCESS = [
  { id: 'free', label: { en: 'Free to read', vi: 'Đọc miễn phí' } },
  { id: 'abstract-only', label: { en: 'Free abstract only', vi: 'Chỉ miễn phí phần tóm tắt' } },
] as const satisfies readonly Option<string>[];
export type ResourceAccess = (typeof RESOURCE_ACCESS)[number]['id'];

/** One external link with our own summary, written after opening and reading the source. */
export interface Resource {
  /** Stable kebab-case id, used by other data files to point here. */
  id: string;
  url: string;
  /** Original title, never translated. */
  title: string;
  /** People who made it, when the page names them. */
  authors?: string;
  /** Site, journal or institution that published it. */
  publisher: string;
  /** Year of publication or of the last editorial review, when the page states it. */
  year?: number;
  topic: ResourceTopic;
  type: ResourceType;
  level: ResourceLevel;
  /** Language of the source itself. */
  language: Language;
  access: ResourceAccess;
  /** Overview in our own words, 2–4 sentences per language. */
  summary: Localized;
  /** Day the link was last opened and compared with the summary, as YYYY-MM-DD. */
  lastChecked: string;
}
