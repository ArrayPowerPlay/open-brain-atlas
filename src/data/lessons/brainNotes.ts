/**
 * Notes that every lesson on the 3D brain needs under "Simplified here", so that nobody takes the lights for a scan or
 * the lines for measured nerve tracts. The first one comes from WHOLE_BRAIN_ACTIVE (sources.ts). Spread them into `simplified`; a test makes sure that no lesson forgets them.
 */
import type { Localized } from '../../i18n/index.ts';

export const BRAIN_NOTES: readonly [Localized, Localized] = [
  {
    en: 'The whole brain is always active. Light only marks the part that the text is about; it is not a brain scan.',
    vi: 'Cả bộ não luôn hoạt động. Ánh sáng chỉ đánh dấu phần đang được nói tới, không phải ảnh chụp não.',
  },
  {
    en: 'The connecting lines are illustrations. They show what is linked, not the measured course of nerve tracts.',
    vi: 'Các đường nối là minh hoạ. Chúng cho thấy phần nào nối với phần nào, không phải đường đi đo được của bó sợi.',
  },
];

/** Stands in the picture of every lesson about an illness, from beginning to end: `caption` of its story. */
export const HEALTH_CAPTION: Localized = {
  en: 'For understanding only, not medical advice',
  vi: 'Chỉ để hiểu biết, không phải lời khuyên y tế',
};
