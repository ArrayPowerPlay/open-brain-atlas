/**
 * English interface texts. This file defines the set of keys; vi.ts must translate every one of them.
 * Keys are flat and prefixed by area. `{name}` marks a value that is filled in by `t()`.
 * Long content (regions, facts, quiz questions…) belongs in data files as `Localized` values, not here.
 */
export const en = {
  'site.pageTitle': '{page} · Open Brain Atlas',
  'site.skipToContent': 'Skip to content',
  'site.loading': 'Loading…',
  'site.loadError': 'This page didn’t load. Check your connection, then reload.',
  'site.reload': 'Reload page',

  'settings.switchLanguage': 'Switch to Vietnamese',
  'settings.useDarkTheme': 'Switch to dark theme',
  'settings.useLightTheme': 'Switch to light theme',

  // Each short label is shown on phones and must be the start of the full label.
  'nav.label': 'Main',
  'nav.brain': '3D brain',
  'nav.brain.short': '3D brain',
  'nav.neuron': 'Neuron',
  'nav.neuron.short': 'Neuron',
  'nav.quiz': 'Quiz',
  'nav.quiz.short': 'Quiz',
  'nav.facts': 'Facts & myths',
  'nav.facts.short': 'Facts',
  'nav.resources': 'Resources',
  'nav.resources.short': 'Resources',

  'brain.loading': 'Loading the 3D brain…',

  'neuron.title': 'How neurons work',
  'neuron.intro': 'Watch neurons fire, connect and change, at full speed or in slow motion.',

  'quiz.title': 'Brain quiz',
  'quiz.intro': 'Name regions, find them on the 3D brain, and recall what they help you do.',

  'facts.title': 'Facts & myths',
  'facts.intro': 'Surprising things that are true about the brain, and popular ideas that are not.',

  'resources.title': 'Resources',
  'resources.intro': 'Videos, articles and papers for beginners, each with a short summary so you can pick where to start.',
} as const;
