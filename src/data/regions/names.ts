/**
 * Names, search words and colours of the brain regions.
 *
 * Colours come from the `--region-N` tokens. They were picked so that regions that touch each other on the
 * model look clearly different.
 */
import type { RegionNames } from './schema.ts';
import type { RegionId } from './structure.ts';

export const REGION_NAMES: Readonly<Record<RegionId, RegionNames>> = {
  'frontal-lobe': {
    name: { en: 'Frontal lobe', vi: 'Thuỳ trán' },
    aliases: { en: ['premotor cortex', 'forehead'], vi: ['vỏ não tiền vận động', 'vỏ tiền vận động'] },
    color: '--region-20',
  },
  'prefrontal-cortex': {
    name: { en: 'Prefrontal cortex', vi: 'Vỏ não trước trán' },
    // Broca’s area is a part of this region on the model, without a border of its own; see the note in content/cortex.ts.
    aliases: { en: ['PFC', 'Broca’s area'], vi: ['vỏ trước trán', 'vỏ não tiền trán', 'vùng Broca'] },
    color: '--region-5',
  },
  'motor-cortex': {
    name: { en: 'Motor cortex', vi: 'Vỏ não vận động' },
    aliases: { en: ['precentral gyrus', 'M1', 'movement'], vi: ['vỏ vận động', 'hồi trước trung tâm'] },
    color: '--region-13',
  },
  'parietal-lobe': {
    name: { en: 'Parietal lobe', vi: 'Thuỳ đỉnh' },
    aliases: { en: [], vi: [] },
    color: '--region-7',
  },
  'somatosensory-cortex': {
    name: { en: 'Somatosensory cortex', vi: 'Vỏ não cảm giác thân thể' },
    aliases: {
      en: ['postcentral gyrus', 'S1', 'sensory cortex', 'touch'],
      vi: ['vỏ cảm giác thân thể', 'hồi sau trung tâm', 'xúc giác'],
    },
    color: '--region-4',
  },
  'temporal-lobe': {
    name: { en: 'Temporal lobe', vi: 'Thuỳ thái dương' },
    aliases: { en: ['auditory cortex'], vi: ['vỏ não thính giác', 'vỏ thính giác'] },
    color: '--region-9',
  },
  'occipital-lobe': {
    name: { en: 'Occipital lobe', vi: 'Thuỳ chẩm' },
    aliases: { en: ['visual cortex', 'V1'], vi: ['vỏ não thị giác', 'vỏ thị giác'] },
    color: '--region-12',
  },
  insula: {
    name: { en: 'Insula', vi: 'Thuỳ đảo' },
    aliases: { en: ['insular cortex', 'insular lobe'], vi: ['vỏ đảo', 'vỏ não thuỳ đảo'] },
    color: '--region-3',
  },
  'cingulate-cortex': {
    name: { en: 'Cingulate cortex', vi: 'Vỏ não hồi đai' },
    aliases: { en: ['cingulate gyrus', 'ACC'], vi: ['hồi đai', 'vỏ não đai'] },
    color: '--region-2',
  },
  'corpus-callosum': {
    name: { en: 'Corpus callosum', vi: 'Thể chai' },
    aliases: { en: [], vi: ['cầu nối hai bán cầu'] },
    color: '--region-17',
  },
  thalamus: {
    name: { en: 'Thalamus', vi: 'Đồi thị' },
    aliases: { en: [], vi: ['đồi não'] },
    color: '--region-16',
  },
  hypothalamus: {
    name: { en: 'Hypothalamus', vi: 'Vùng dưới đồi' },
    aliases: { en: [], vi: ['vùng hạ đồi', 'hạ đồi', 'dưới đồi thị'] },
    color: '--region-8',
  },
  hippocampus: {
    name: { en: 'Hippocampus', vi: 'Hồi hải mã' },
    aliases: { en: ['hippocampi', 'seahorse'], vi: ['chân hải mã', 'cá ngựa'] },
    color: '--region-18',
  },
  amygdala: {
    name: { en: 'Amygdala', vi: 'Hạch hạnh nhân' },
    aliases: { en: ['amygdalae', 'almond'], vi: ['thể hạnh nhân'] },
    color: '--region-6',
  },
  'basal-ganglia': {
    name: { en: 'Basal ganglia', vi: 'Hạch nền' },
    aliases: {
      en: ['basal nuclei', 'striatum', 'caudate nucleus', 'putamen', 'globus pallidus', 'nucleus accumbens'],
      vi: ['nhân nền', 'hạch đáy', 'thể vân', 'nhân đuôi', 'nhân bèo sẫm', 'cầu nhạt', 'nhân accumbens'],
    },
    color: '--region-11',
  },
  ventricles: {
    name: { en: 'Ventricles', vi: 'Não thất' },
    aliases: { en: ['cerebrospinal fluid', 'CSF'], vi: ['dịch não tuỷ', 'buồng não'] },
    color: '--region-10',
  },
  cerebellum: {
    name: { en: 'Cerebellum', vi: 'Tiểu não' },
    aliases: { en: ['little brain'], vi: [] },
    color: '--region-19',
  },
  midbrain: {
    name: { en: 'Midbrain', vi: 'Não giữa' },
    aliases: { en: ['mesencephalon', 'brainstem'], vi: ['trung não', 'thân não'] },
    color: '--region-15',
  },
  pons: {
    name: { en: 'Pons', vi: 'Cầu não' },
    aliases: { en: ['brainstem'], vi: ['thân não'] },
    color: '--region-1',
  },
  medulla: {
    name: { en: 'Medulla', vi: 'Hành não' },
    aliases: { en: ['medulla oblongata', 'brainstem'], vi: ['hành tuỷ', 'thân não'] },
    color: '--region-14',
  },
};
