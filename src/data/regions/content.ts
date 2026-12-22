/**
 * Written content of the brain regions, shown in the information panel. The texts are split by layer in
 * `content/`. Every claim needs a source that was opened and read.
 */
import { brainstemCerebellumContent } from './content/brainstem-cerebellum.ts';
import { cortexContent } from './content/cortex.ts';
import { deepContent } from './content/deep.ts';
import type { RegionContent } from './schema.ts';

export const regionContent: readonly RegionContent[] = [...cortexContent, ...deepContent, ...brainstemCerebellumContent];
