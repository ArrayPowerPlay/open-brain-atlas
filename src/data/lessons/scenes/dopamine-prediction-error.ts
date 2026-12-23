/**
 * Scene 8: dopamine neurons signal the gap between the reward that was expected and the one that came.
 */
import { defineScene } from '../schema.ts';
import { DOPAMINE_PREDICTION_ERROR } from '../sources.ts';

export const dopaminePredictionError = defineScene({
  id: 'dopamine-prediction-error',
  title: { en: 'Dopamine and prediction error', vi: 'Dopamine và sai số dự đoán' },
  description: {
    en: 'A dopamine neuron next to a chart of its spikes in several trials. It fires more for unexpected juice, later for the light that announces the juice, and falls silent when the announced juice does not come.',
    vi: 'Một neuron dopamine bên cạnh biểu đồ các xung của nó qua nhiều lượt thử. Nó phát xung nhiều hơn khi có nước quả bất ngờ, về sau là khi thấy ánh đèn báo trước, và lặng đi khi nước quả đã báo mà không tới.',
  },
  phases: [
    {
      id: 'baseline',
      seconds: 7,
      title: { en: 'Always ticking over', vi: 'Lúc nào cũng phát xung rải rác' },
      text: {
        en: 'Even when nothing happens, this midbrain dopamine neuron fires now and then. Each mark is one spike, each row one trial.',
        vi: 'Neuron dopamine này ở não giữa luôn phát xung rải rác, dù không có gì xảy ra. Mỗi vạch là một xung, mỗi hàng một lượt thử.',
      },
    },
    {
      id: 'surprise',
      seconds: 7,
      title: { en: 'Unexpected juice', vi: 'Nước quả bất ngờ' },
      text: {
        en: 'A monkey gets a drop of juice it did not expect. The neuron answers with a short burst: better than predicted.',
        vi: 'Con khỉ được một giọt nước quả mà nó không ngờ tới. Neuron đáp lại bằng một loạt xung ngắn: tốt hơn dự đoán.',
      },
    },
    {
      id: 'learning',
      seconds: 9.5,
      title: { en: 'Learning what the light means', vi: 'Học ý nghĩa của ánh đèn' },
      text: {
        en: 'Now a light always comes on before the juice. Trial by trial, the burst moves from the juice to the light, the first sign of juice.',
        vi: 'Giờ trước khi có nước quả, đèn luôn bật sáng. Qua từng lượt, loạt xung chuyển dần từ lúc có nước quả sang lúc đèn sáng, dấu hiệu đầu tiên báo sắp có nước quả.',
      },
    },
    {
      id: 'predicted',
      seconds: 7,
      title: { en: 'Exactly as predicted', vi: 'Đúng như dự đoán' },
      text: {
        en: 'The same juice no longer makes the neuron react. So its signal is not simply pleasure: the juice was no surprise.',
        vi: 'Vẫn nước quả đó nhưng neuron không còn phản ứng. Vậy tín hiệu này không đơn giản là khoái cảm: nước quả chẳng có gì bất ngờ.',
      },
    },
    {
      id: 'omission',
      seconds: 7,
      title: { en: 'The juice does not come', vi: 'Nước quả không tới' },
      text: {
        en: 'The light comes on, but no juice follows. When it was due, firing drops below the usual level: worse than predicted.',
        vi: 'Đèn sáng nhưng không có nước quả. Đúng lúc đáng lẽ phải có, neuron phát xung ít hơn mức nền: kém hơn dự đoán.',
      },
    },
    {
      id: 'error',
      seconds: 7.5,
      title: { en: 'A prediction error', vi: 'Sai số dự đoán' },
      text: {
        en: 'The neuron reports the difference between the reward received and the reward predicted. This could teach other brain areas to predict better.',
        vi: 'Neuron báo độ chênh giữa phần thưởng nhận được và phần thưởng đã dự đoán. Tín hiệu này có thể giúp các vùng não khác dự đoán tốt hơn.',
      },
    },
  ],
  labels: {
    neuron: { en: 'Dopamine neuron', vi: 'Neuron dopamine' },
    light: { en: 'Light', vi: 'Đèn' },
    juice: { en: 'Juice', vi: 'Nước quả' },
    noJuice: { en: 'No juice', vi: 'Không có' },
    nothing: { en: 'Nothing happens', vi: 'Không có gì xảy ra' },
    trials: { en: 'Spikes, trial by trial', vi: 'Xung trong từng lượt thử' },
    rate: { en: 'Firing rate', vi: 'Tần số phát xung' },
    baseline: { en: 'Usual level', vi: 'Mức nền' },
    more: { en: 'Burst', vi: 'Tăng vọt' },
    unchanged: { en: 'No change', vi: 'Không đổi' },
    less: { en: 'Falls silent', vi: 'Lặng đi' },
    surprising: { en: 'Unexpected juice', vi: 'Nước quả bất ngờ' },
    expected: { en: 'Juice as announced', vi: 'Đã báo và có tới' },
    missed: { en: 'Announced, but no juice', vi: 'Đã báo mà không tới' },
    better: { en: 'Better than predicted', vi: 'Tốt hơn dự đoán' },
    same: { en: 'As predicted', vi: 'Đúng như dự đoán' },
    worse: { en: 'Worse than predicted', vi: 'Kém hơn dự đoán' },
    time: { en: 'Time', vi: 'Thời gian' },
  },
  simplified: [
    {
      en: 'The spikes, rates and times are computed for this scene after the published pattern. They are not recordings.',
      vi: 'Các xung, tần số và mốc thời gian do cảnh này tính ra, phỏng theo kết quả đã công bố. Đây không phải số liệu đo thật.',
    },
    {
      en: 'Learning takes many more than eight trials, and the shift from juice to light need not be this smooth.',
      vi: 'Việc học cần nhiều hơn tám lượt thử, và sự chuyển từ nước quả sang ánh đèn không nhất thiết đều đặn như vậy.',
    },
    {
      en: 'Most dopamine neurons in the midbrain behave like this, not all. They also react briefly to things that simply stand out, before their value is clear.',
      vi: 'Đa số, chứ không phải mọi, neuron dopamine ở não giữa phản ứng như vậy. Chúng còn phản ứng thoáng qua với thứ chỉ đơn giản là nổi bật, trước khi rõ nó có giá trị gì.',
    },
    {
      en: 'The lamp and the drop only stand for the light and the juice; neither touches the neuron. The branches, the number of endings and the speed of the signals are not to scale.',
      vi: 'Bóng đèn và giọt nước chỉ là ký hiệu cho ánh đèn và nước quả, không chạm vào neuron. Các nhánh, số đầu tận cùng và tốc độ tín hiệu không đúng tỉ lệ thật.',
    },
  ],
  sources: ['schultz-dayan-montague', DOPAMINE_PREDICTION_ERROR],
});
