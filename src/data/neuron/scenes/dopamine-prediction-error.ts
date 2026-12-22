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
      seconds: 6,
      title: { en: 'Always ticking over', vi: 'Lúc nào cũng phát xung rải rác' },
      text: {
        en: 'This is a dopamine neuron in the midbrain. It fires now and then even when nothing happens. Each mark is one spike, each row one trial.',
        vi: 'Đây là một neuron dopamine ở não giữa. Ngay cả khi không có gì xảy ra, nó vẫn phát xung rải rác. Mỗi vạch là một xung, mỗi hàng là một lượt thử.',
      },
    },
    {
      id: 'surprise',
      seconds: 6.5,
      title: { en: 'Unexpected juice', vi: 'Nước quả bất ngờ' },
      text: {
        en: 'A monkey gets a drop of juice it did not expect. The neuron answers with a short burst: this was better than predicted.',
        vi: 'Con khỉ được một giọt nước quả mà nó không ngờ tới. Neuron đáp lại bằng một loạt xung ngắn: tốt hơn dự đoán.',
      },
    },
    {
      id: 'learning',
      seconds: 9.5,
      title: { en: 'Learning what the light means', vi: 'Học ý nghĩa của ánh đèn' },
      text: {
        en: 'Now a light always comes on before the juice. Trial by trial, the burst moves from the juice to the light, the first sign that juice is on its way.',
        vi: 'Giờ trước khi có nước quả, đèn luôn bật sáng. Qua từng lượt, loạt xung chuyển dần từ lúc có nước quả sang lúc đèn sáng, dấu hiệu đầu tiên cho biết sắp có nước quả.',
      },
    },
    {
      id: 'predicted',
      seconds: 6.5,
      title: { en: 'Exactly as predicted', vi: 'Đúng như dự đoán' },
      text: {
        en: 'It is the same juice, but the neuron no longer reacts to it. So this signal is not simply pleasure: nothing about the juice was news.',
        vi: 'Vẫn là nước quả đó, nhưng neuron không còn phản ứng với nó nữa. Vậy tín hiệu này không đơn giản là khoái cảm: giọt nước quả chẳng có gì bất ngờ.',
      },
    },
    {
      id: 'omission',
      seconds: 6.5,
      title: { en: 'The juice does not come', vi: 'Nước quả không tới' },
      text: {
        en: 'The light comes on, but no juice follows. At the moment it was due, firing drops below the usual level: worse than predicted.',
        vi: 'Đèn sáng nhưng không có nước quả. Đúng lúc đáng lẽ phải có, neuron phát xung ít hơn cả mức nền: kém hơn dự đoán.',
      },
    },
    {
      id: 'error',
      seconds: 7.5,
      title: { en: 'A prediction error', vi: 'Sai số dự đoán' },
      text: {
        en: 'What the neuron reports is the difference between the reward that came and the reward that was predicted. Such a signal could teach other brain areas to predict better.',
        vi: 'Điều neuron báo đi là độ chênh giữa phần thưởng nhận được và phần thưởng đã dự đoán. Tín hiệu như vậy có thể giúp các vùng não khác học cách dự đoán tốt hơn.',
      },
    },
  ],
  labels: {
    neuron: { en: 'Dopamine neuron', vi: 'Neuron dopamine' },
    light: { en: 'Light', vi: 'Đèn' },
    juice: { en: 'Juice', vi: 'Nước quả' },
    noJuice: { en: 'No juice', vi: 'Không có' },
    trials: { en: 'Spikes, trial by trial', vi: 'Xung trong từng lượt thử' },
    rate: { en: 'Firing rate', vi: 'Tần số phát xung' },
    baseline: { en: 'Usual level', vi: 'Mức nền' },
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
  ],
  sources: ['schultz-dayan-montague', DOPAMINE_PREDICTION_ERROR],
});
