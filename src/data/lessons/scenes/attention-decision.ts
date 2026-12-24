/**
 * Scene: crossing a road, to show how the brain selects what matters and weighs a choice before it acts. It plays on the
 * 3D brain; what lights up when is in src/features/lessons/scenes/attentionDecisionStory.ts.
 */
import { BRAIN_NOTES } from '../brainNotes.ts';
import { defineScene } from '../schema.ts';
import { BF_ATTENTION, BF_DECISIONS, BRAIN_FACTS_BOOK, UTH_ASSOCIATION, WHOLE_BRAIN_ACTIVE } from '../sources.ts';

export const attentionDecision = defineScene({
  id: 'attention-decision',
  title: { en: 'Attention and choice', vi: 'Chú ý và quyết định' },
  description: {
    en: 'At a busy road, the areas for sight and hearing light up, then parts of the frontal and parietal lobes. In the corner stands a glass traffic light, beside it two bars that weigh going now against waiting.',
    vi: 'Bên một con đường đông xe, vùng nhìn và vùng nghe sáng lên, rồi tới các phần của thuỳ trán và thuỳ đỉnh. Ở góc hình có đèn giao thông bằng kính, cạnh đó là hai cột so việc đi ngay với việc chờ.',
  },
  phases: [
    {
      id: 'kerb',
      seconds: 7,
      title: { en: 'At the edge of a road', vi: 'Bên lề đường' },
      text: {
        en: 'You want to cross a busy road. More sights and sounds arrive than your brain can process at once.',
        vi: 'Bạn muốn băng qua một con đường đông. Hình ảnh và âm thanh dồn tới nhiều hơn mức não xử lý được cùng lúc.',
      },
    },
    {
      id: 'search',
      seconds: 7,
      title: { en: 'You look for the light', vi: 'Bạn tìm đèn giao thông' },
      text: {
        en: 'So you look for the traffic light. When you steer your attention, areas in the frontal and parietal lobes are active.',
        vi: 'Thế là bạn tìm đèn giao thông. Khi ta chủ động chú ý, các vùng ở thuỳ trán và thuỳ đỉnh hoạt động.',
      },
    },
    {
      id: 'horn',
      seconds: 7.5,
      title: { en: 'A horn!', vi: 'Tiếng còi xe!' },
      text: {
        en: 'A sudden horn pulls your attention away. A network of frontal and parietal areas, mainly in the right half, responds to it.',
        vi: 'Tiếng còi bất ngờ kéo sự chú ý của bạn đi. Một mạng lưới vùng trán và đỉnh, chủ yếu ở nửa não phải, phản ứng với nó.',
      },
    },
    {
      id: 'weigh',
      seconds: 8,
      title: { en: 'Go or wait?', vi: 'Đi hay chờ?' },
      text: {
        en: 'You are late, but going now is dangerous. The prefrontal cortex helps to weigh this, together with deep regions linked to motivation and emotion.',
        vi: 'Bạn đang muộn, nhưng đi ngay thì nguy hiểm. Vỏ não trước trán giúp cân nhắc, cùng các vùng sâu liên quan tới động lực và cảm xúc.',
      },
    },
    {
      id: 'wait',
      seconds: 6.5,
      title: { en: 'You wait', vi: 'Bạn chờ' },
      text: {
        en: 'The outer side of the prefrontal cortex helps to hold back the urge to go. So you stay.',
        vi: 'Phần mặt ngoài của vỏ não trước trán giúp kìm lại ý muốn đi ngay. Bạn đứng yên tại chỗ.',
      },
    },
    {
      id: 'go',
      seconds: 7,
      title: { en: 'Green: you walk', vi: 'Đèn xanh: bạn bước đi' },
      text: {
        en: 'Now it is safe. The plan becomes a movement: signals from the motor cortex run down towards the legs.',
        vi: 'Giờ thì an toàn rồi. Kế hoạch biến thành cử động: tín hiệu từ vỏ não vận động chạy xuống phía đôi chân.',
      },
    },
  ],
  labels: {
    sight: { en: 'Sight', vi: 'Nhìn' },
    hearing: { en: 'Hearing', vi: 'Nghe' },
    frontal: { en: 'Frontal lobe', vi: 'Thuỳ trán' },
    parietal: { en: 'Parietal lobe', vi: 'Thuỳ đỉnh' },
    rightHalf: { en: 'Right half', vi: 'Nửa não phải' },
    prefrontal: { en: 'Prefrontal cortex', vi: 'Vỏ não trước trán' },
    amygdala: { en: 'Amygdala', vi: 'Hạch hạnh nhân' },
    accumbens: { en: 'Nucleus accumbens', vi: 'Nhân accumbens' },
    lateral: { en: 'Its outer side', vi: 'Phần mặt ngoài' },
    motor: { en: 'Motor cortex', vi: 'Vỏ não vận động' },
  },
  simplified: [
    ...BRAIN_NOTES,
    {
      en: 'No single spot is the boss that decides. A choice comes out of many regions working together, and thinking and feeling do not fight each other in separate brains.',
      vi: 'Không có "ông chủ" nào ngồi một chỗ mà quyết định. Lựa chọn đến từ nhiều vùng cùng làm việc, và lý trí với cảm xúc không phải hai bộ não đánh nhau.',
    },
    {
      en: 'In real life these steps overlap and take far less time. The two bars are a picture of the choice, not something measured.',
      vi: 'Ngoài đời, các bước này chồng lên nhau và nhanh hơn nhiều. Hai cột chỉ là hình minh hoạ cho việc cân nhắc, không phải số đo.',
    },
    {
      en: 'The model has no borders for the smaller areas, so their spots are approximate.',
      vi: 'Mô hình không có ranh giới của các vùng nhỏ, nên vị trí các đốm là gần đúng.',
    },
  ],
  sources: [BF_ATTENTION, BF_DECISIONS, UTH_ASSOCIATION, BRAIN_FACTS_BOOK, WHOLE_BRAIN_ACTIVE],
});
