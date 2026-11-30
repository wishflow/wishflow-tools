import type { LocalizedCampaignCopy } from './cow-gulch-wave-intros';

/** Original APK English strings with project Chinese translations. */
export const nevada04CampaignCopy = Object.freeze({
  title: Object.freeze({ en: 'Hoover Valley', zh: '胡佛谷' }),
  overview: Object.freeze({
    en: 'Hoover Valley is a well traveled location, mainly because of the nearby lake, in which you can take a swim after a having nice, long walk.',
    zh: '胡佛谷交通繁忙，主要是因为附近有一座湖。走过一段惬意的长路后，你可以到湖里游泳。',
  }),
}) satisfies {
  title: LocalizedCampaignCopy;
  overview: LocalizedCampaignCopy;
};
