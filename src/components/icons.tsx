/**
 * The site's own icon set: 24×24 line drawings with one stroke width, coloured by the surrounding text.
 * Icons are decorative; the control around them must provide the accessible name.
 */
import type { ReactNode } from 'react';

/** Shared SVG frame, so that every icon has the same size, stroke and line ends. */
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** A brain seen from the side, facing left, with the cerebellum and brainstem below. */
export function BrainIcon() {
  return (
    <Icon>
      <path d="M12.5 16.8H8.5a3.4 3.4 0 0 1-3.3-3.1A4.1 4.1 0 0 1 3.8 7.7 5 5 0 0 1 9 4a7 7 0 0 1 6.5.3 6 6 0 0 1 5 4.9 5 5 0 0 1-.6 4.8" />
      <path d="M12.5 16.8c.4-3 4.8-4.6 7.4-2.8 1.2 2.6-1.6 4.7-4.4 4.3M12.5 16.8c1.3.6 1.8 2.2 1.8 4.2" />
      <path d="M8 12.7c3.3.2 5.3-1.1 6.2-4.2" />
    </Icon>
  );
}

/** A graduation cap with its tassel. */
export function LessonsIcon() {
  return (
    <Icon>
      <path d="M12 4.8 2.5 9.3 12 13.8l9.5-4.5ZM6.5 11.4v4.8c1.5 1.4 3.4 2.1 5.5 2.1s4-.7 5.5-2.1v-4.8M21.5 9.3v5.7" />
    </Icon>
  );
}

/** A flask with something bubbling in it. */
export function LabIcon() {
  return (
    <Icon>
      <path d="M9 3.5h6M10 3.5v6L4.9 18a1.8 1.8 0 0 0 1.6 2.7h11a1.8 1.8 0 0 0 1.6-2.7L14 9.5v-6M7.4 14.2h9.2" />
      <path d="M10.5 17.4v.01M13.8 16.9v.01" />
    </Icon>
  );
}

/** A question mark in a speech bubble. */
export function QuizIcon() {
  return (
    <Icon>
      <path d="M12 3.5c5 0 8.5 3.2 8.5 7.5s-3.5 7.5-8.5 7.5c-.9 0-1.7-.1-2.5-.3L5 20.5l.6-4.3C4.2 14.9 3.5 13.1 3.5 11c0-4.3 3.5-7.5 8.5-7.5Z" />
      <path d="M9.8 9.2a2.3 2.3 0 1 1 3.3 2.1c-.8.4-1.1.8-1.1 1.5M12 15.2v.01" />
    </Icon>
  );
}

/** A star of light with a smaller one beside it. */
export function SparkIcon() {
  return (
    <Icon>
      <path d="M10.5 4.5c.7 4 2.5 5.8 6.5 6.5-4 .7-5.8 2.5-6.5 6.5-.7-4-2.5-5.8-6.5-6.5 4-.7 5.8-2.5 6.5-6.5ZM18.2 15.2c.3 1.7 1.1 2.5 2.8 2.8-1.7.3-2.5 1.1-2.8 2.8-.3-1.7-1.1-2.5-2.8-2.8 1.7-.3 2.5-1.1 2.8-2.8Z" />
    </Icon>
  );
}

/** A clock whose hand is turned back. */
export function HistoryIcon() {
  return (
    <Icon>
      <path d="M4 5v4.5h4.5M4.4 9.3a8.2 8.2 0 1 1-.5 4.2M12 7.8v4.6l3 1.8" />
    </Icon>
  );
}

/** Three dots: more choices. */
export function MoreIcon() {
  return (
    <Icon>
      <path d="M5.5 12h.01M12 12h.01M18.5 12h.01" strokeWidth="3.4" />
    </Icon>
  );
}

/** A disc of which one half is filled: partly right. */
export function PartlyIcon() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="7.6" />
      <path d="M12 4.4a7.6 7.6 0 0 0 0 15.2Z" fill="currentColor" />
    </Icon>
  );
}

/** Two arrows pulling apart: not settled. */
export function DebatedIcon() {
  return (
    <Icon>
      <path d="M10 5.5 5.5 10l4.5 4.5M5.5 10h13M14 9.5l4.5 4.5-4.5 4.5M18.5 14h-13" />
    </Icon>
  );
}

/** Two arrows to opposite corners: show it larger. */
export function EnlargeIcon() {
  return (
    <Icon>
      <path d="M13.5 5H19v5.5M10.5 19H5v-5.5M19 5l-5.8 5.8M5 19l5.8-5.8" />
    </Icon>
  );
}

/** A light bulb. */
export function FactsIcon() {
  return (
    <Icon>
      <path d="M9 17c0-2-3-3.4-3-7.3a6 6 0 0 1 12 0C18 13.6 15 15 15 17ZM9.5 20.5h5" />
    </Icon>
  );
}

/** An open book. */
export function ResourcesIcon() {
  return (
    <Icon>
      <path d="M12 6.5C10 5 7 4.5 3.5 4.8v13.4c3.5-.3 6.5.2 8.5 1.7 2-1.5 5-2 8.5-1.7V4.8C17 4.5 14 5 12 6.5ZM12 6.5v13.4" />
    </Icon>
  );
}

/** A moon: switch to the dark theme. */
export function MoonIcon() {
  return (
    <Icon>
      <path d="M20 14.2A8.2 8.2 0 0 1 9.8 4 8.2 8.2 0 1 0 20 14.2Z" />
    </Icon>
  );
}

/** A sun: switch to the light theme. */
export function SunIcon() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.8v1.7M12 19.5v1.7M2.8 12h1.7M19.5 12h1.7M5.5 5.5l1.2 1.2M17.3 17.3l1.2 1.2M18.5 5.5l-1.2 1.2M6.7 17.3l-1.2 1.2" />
    </Icon>
  );
}

/** A triangle: play. */
export function PlayIcon() {
  return (
    <Icon>
      <path d="M8 5.2v13.6a.6.6 0 0 0 .9.5l10.6-6.8a.6.6 0 0 0 0-1L8.9 4.7a.6.6 0 0 0-.9.5Z" fill="currentColor" />
    </Icon>
  );
}

/** Two bars: pause. */
export function PauseIcon() {
  return (
    <Icon>
      <path d="M8 5.5v13M16 5.5v13" strokeWidth="3.6" />
    </Icon>
  );
}

/** An arrow going round: play from the start. */
export function RestartIcon() {
  return (
    <Icon>
      <path d="M5 4.5v5h5M5.4 9.3a7.6 7.6 0 1 1-.9 4.6" />
    </Icon>
  );
}

/** An arrow pointing left: previous. */
export function PreviousIcon() {
  return (
    <Icon>
      <path d="M19 12H5M10.5 6.5 5 12l5.5 5.5" />
    </Icon>
  );
}

/** An arrow pointing right: next. */
export function NextIcon() {
  return (
    <Icon>
      <path d="M5 12h14M13.5 6.5 19 12l-5.5 5.5" />
    </Icon>
  );
}

/** A plus: zoom in. */
export function PlusIcon() {
  return (
    <Icon>
      <path d="M12 5.5v13M5.5 12h13" />
    </Icon>
  );
}

/** A minus: zoom out. */
export function MinusIcon() {
  return (
    <Icon>
      <path d="M5.5 12h13" />
    </Icon>
  );
}

/** Four corners around a dot: show the whole picture again. */
export function ResetViewIcon() {
  return (
    <Icon>
      <path d="M4 8.5V5.5A1.5 1.5 0 0 1 5.5 4h3M15.5 4h3A1.5 1.5 0 0 1 20 5.5v3M20 15.5v3a1.5 1.5 0 0 1-1.5 1.5h-3M8.5 20h-3A1.5 1.5 0 0 1 4 18.5v-3" />
      <circle cx="12" cy="12" r="2.6" />
    </Icon>
  );
}

/** A cross: close. */
export function CloseIcon() {
  return (
    <Icon>
      <path d="m6.5 6.5 11 11M17.5 6.5l-11 11" />
    </Icon>
  );
}

/** A magnifying glass: search. */
export function SearchIcon() {
  return (
    <Icon>
      <circle cx="10.8" cy="10.8" r="6.3" />
      <path d="m15.6 15.6 4.4 4.4" />
    </Icon>
  );
}

/** An indented list: all regions. */
export function ListIcon() {
  return (
    <Icon>
      <path d="M4.5 6h.01M8.5 6h11M8.5 12h.01M12.5 12h7M4.5 18h.01M8.5 18h11" />
    </Icon>
  );
}

/** A letter i in a circle: more information. */
export function InfoIcon() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="8.3" />
      <path d="M12 11.2v5M12 7.8v.01" />
    </Icon>
  );
}

/** A small arrow pointing down; rotate it with CSS for other directions. */
export function ChevronIcon() {
  return (
    <Icon>
      <path d="m6.5 9.5 5.5 5.5 5.5-5.5" />
    </Icon>
  );
}

/** A tick: right. */
export function CheckIcon() {
  return (
    <Icon>
      <path d="m5.5 12.6 4.3 4.4 8.7-9.6" />
    </Icon>
  );
}

/** The brain of BrainIcon with one region filled in. */
export function SpottedBrainIcon() {
  return (
    <Icon>
      <path d="M12.5 16.8H8.5a3.4 3.4 0 0 1-3.3-3.1A4.1 4.1 0 0 1 3.8 7.7 5 5 0 0 1 9 4a7 7 0 0 1 6.5.3 6 6 0 0 1 5 4.9 5 5 0 0 1-.6 4.8" />
      <path d="M12.5 16.8c.4-3 4.8-4.6 7.4-2.8 1.2 2.6-1.6 4.7-4.4 4.3M12.5 16.8c1.3.6 1.8 2.2 1.8 4.2" />
      <path d="M8.2 7.6c1.6-1.5 4.6-1.4 5.4.1.7 1.5-.6 3.2-2.7 3.6-2 .4-3.7-.3-3.7-1.7 0-.7.4-1.4 1-2Z" fill="currentColor" />
    </Icon>
  );
}

/** The brain of BrainIcon with a pointer on it. */
export function PointedBrainIcon() {
  return (
    <Icon>
      <path d="M8.5 16.8a3.4 3.4 0 0 1-3.3-3.1A4.1 4.1 0 0 1 3.8 7.7 5 5 0 0 1 9 4a7 7 0 0 1 6.5.3 6 6 0 0 1 5 4.9c.2 1 .1 1.9-.2 2.8" />
      <path d="m11 9.5 3.3 10.7 2.2-4.1 4.4-1.4Z" fill="currentColor" />
    </Icon>
  );
}

/** The brain of BrainIcon with a covered label tied to it. */
export function LabelledBrainIcon() {
  return (
    <Icon>
      <path d="M12.5 16.8H8.5a3.4 3.4 0 0 1-3.3-3.1A4.1 4.1 0 0 1 3.8 7.7 5 5 0 0 1 9 4a7 7 0 0 1 6.5.3 6 6 0 0 1 4.6 3.4" />
      <path d="M9.5 10.2 14 13.5M12.5 16.8c1.3.6 1.8 2.2 1.8 4.2" />
      <circle cx="9" cy="9.8" r="1" fill="currentColor" />
      <rect x="14" y="11.3" width="8" height="5" rx="1.6" fill="currentColor" />
    </Icon>
  );
}

/** Three answers, one of them chosen. */
export function ChoicesIcon() {
  return (
    <Icon>
      <circle cx="5.8" cy="5.8" r="2" />
      <circle cx="5.8" cy="12" r="2" fill="currentColor" />
      <circle cx="5.8" cy="18.2" r="2" />
      <path d="M11 5.8h9M11 12h9M11 18.2h9" />
    </Icon>
  );
}

/** Two links of a chain: a link to share. */
export function ShareIcon() {
  return (
    <Icon>
      <path d="M10 14a4 4 0 0 0 5.8.2l3-3a4 4 0 0 0-5.7-5.7l-1.4 1.4M14 10a4 4 0 0 0-5.8-.2l-3 3a4 4 0 0 0 5.7 5.7l1.4-1.4" />
    </Icon>
  );
}

/** An arrow leaving a box: the link opens another site. */
export function ExternalIcon() {
  return (
    <Icon>
      <path d="M10 5H6.5A1.5 1.5 0 0 0 5 6.5v11A1.5 1.5 0 0 0 6.5 19h11a1.5 1.5 0 0 0 1.5-1.5V14M14 4.5h5.5V10M19.5 4.5 11 13" />
    </Icon>
  );
}

/** Three rising bars, filled up to the given level (1–3). */
export function LevelIcon({ level }: { level: number }) {
  return (
    <Icon>
      {[1, 2, 3].map((bar) => (
        <path key={bar} d={`M${bar * 6} 19v-${bar * 4.5}`} strokeWidth="3.6" opacity={bar <= level ? 1 : 0.28} />
      ))}
    </Icon>
  );
}
