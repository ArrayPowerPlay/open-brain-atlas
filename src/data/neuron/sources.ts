/**
 * Textbook chapters cited by several neuron scenes that are not part of the reading list.
 */
import type { SourceLink } from '../sources.ts';

/** Builds a link to a section of the open textbook "Anatomy and Physiology 2e". */
const openStax = (title: string, page: string): SourceLink => ({
  title,
  publisher: 'OpenStax, Anatomy and Physiology 2e',
  url: `https://openstax.org/books/anatomy-and-physiology-2e/pages/${page}`,
});

export const OPENSTAX_NERVOUS_TISSUE = openStax('12.2 Nervous Tissue', '12-2-nervous-tissue');
export const OPENSTAX_ACTION_POTENTIAL = openStax('12.4 The Action Potential', '12-4-the-action-potential');
export const OPENSTAX_COMMUNICATION = openStax(
  '12.5 Communication Between Neurons',
  '12-5-communication-between-neurons',
);
