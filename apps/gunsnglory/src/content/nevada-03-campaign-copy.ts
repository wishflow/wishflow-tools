import type { LocalizedCampaignCopy } from './cow-gulch-wave-intros';

/** Original APK English level name and description with project Chinese translations. */
export const nevada03CampaignCopy = Object.freeze({
  title: Object.freeze({ en: 'Reno', zh: '雷诺' }),
  overview: Object.freeze({
    en: 'Reno is a beautiful small town which is famous for its casino.',
    zh: '雷诺是座美丽的小镇，以赌场闻名。',
  }),
}) satisfies {
  title: LocalizedCampaignCopy;
  overview: LocalizedCampaignCopy;
};
