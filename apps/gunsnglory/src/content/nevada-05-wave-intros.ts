import type { CampaignWaveIntro, LocalizedCampaignCopy } from './cow-gulch-wave-intros';

export type Nevada05DialogueResource =
  | 'T_CAMPAIGN_45_1'
  | 'T_CAMPAIGN_45_2'
  | 'T_CAMPAIGN_45_3'
  | 'T_CAMPAIGN_45_4'
  | 'T_CAMPAIGN_45_5'
  | 'T_CAMPAIGN_45_6'
  | 'T_CAMPAIGN_45_7'
  | 'T_CAMPAIGN_45_8';

export interface Nevada05WaveIntro extends CampaignWaveIntro {
  dialogueResource: Nevada05DialogueResource;
}

const boss: LocalizedCampaignCopy = Object.freeze({ en: 'Boss', zh: '头目' });
const calamity: LocalizedCampaignCopy = Object.freeze({ en: 'Calamity', zh: '卡拉米蒂' });
const engineer: LocalizedCampaignCopy = Object.freeze({ en: 'Engineer', zh: '工程师' });
const gunslinger: LocalizedCampaignCopy = Object.freeze({ en: 'Gunslinger', zh: '枪手' });
const pedro: LocalizedCampaignCopy = Object.freeze({ en: 'Pedro', zh: '佩德罗' });
const settlers: LocalizedCampaignCopy = Object.freeze({ en: 'Settlers', zh: '拓荒者' });

/** APK campaign strings, speaker portraits, and only statically confirmed voice calls. */
export const nevada05WaveIntros: readonly Nevada05WaveIntro[] = Object.freeze([
  {
    waveNumber: 1,
    dialogueResource: 'T_CAMPAIGN_45_1',
    speaker: settlers,
    text: {
      en: 'Quick, my love. We can still catch the train to Las Vegas if we hurry.',
      zh: '快点，亲爱的。我们赶快的话，还赶得上去拉斯维加斯的火车。',
    },
    portraitAsset: 'portrait_settlers',
    voiceSound: 'sound_siedler',
  },
  {
    waveNumber: 2,
    dialogueResource: 'T_CAMPAIGN_45_2',
    speaker: engineer,
    text: {
      en: 'All aboard! The train to California is departing soon.',
      zh: '各位乘客请注意！开往加利福尼亚的列车即将发车。',
    },
    portraitAsset: 'portrait_engineer',
  },
  {
    waveNumber: 3,
    dialogueResource: 'T_CAMPAIGN_45_3',
    speaker: settlers,
    text: {
      en: 'We have to go to a different platform. Hurry up, or we will miss the train.',
      zh: '我们得换到另一个站台。快点，不然就赶不上火车了。',
    },
    portraitAsset: 'portrait_settlers',
    voiceSound: 'sound_siedler',
  },
  {
    waveNumber: 4,
    dialogueResource: 'T_CAMPAIGN_45_4',
    speaker: gunslinger,
    text: {
      en: "Come on, guys! We still need tickets if we don't wanna be stuck here.",
      zh: '伙计们，快点！我们还得买票，不然就只能困在这里了。',
    },
    portraitAsset: 'portrait_gunslinger',
    voiceSound: 'sound_desperado_yihaa',
  },
  {
    waveNumber: 5,
    dialogueResource: 'T_CAMPAIGN_45_5',
    speaker: pedro,
    text: {
      en: 'No problem. We can hold up the train as soon as it leaves the city.',
      zh: '没问题。火车一出城，我们就能把它拦下来。',
    },
    portraitAsset: 'portrait_pedro',
    voiceSound: 'sound_pedro',
  },
  {
    waveNumber: 6,
    dialogueResource: 'T_CAMPAIGN_45_6',
    speaker: calamity,
    text: {
      en: 'Gotcha! I can get to the next city with your ticket.',
      zh: '明白！我可以拿着你的车票去下一座城市。',
    },
    portraitAsset: 'oregon_dakota_portrait_calamity',
    voiceSound: 'sound_sniper_laughing',
  },
  {
    waveNumber: 7,
    dialogueResource: 'T_CAMPAIGN_45_7',
    speaker: engineer,
    text: {
      en: "I'll take you to the next city without a ticket... if you pay up.",
      zh: '我可以不买票带你去下一座城市……不过你得付钱。',
    },
    portraitAsset: 'portrait_engineer',
  },
  {
    waveNumber: 8,
    dialogueResource: 'T_CAMPAIGN_45_8',
    speaker: boss,
    text: {
      en: 'Hey, mommy, look at me! I\'m on my way to the promised land!',
      zh: '嘿，妈妈，快看我！我正要前往那片应许之地！',
    },
    portraitAsset: 'oregon_dakota_portrait_boss',
    voiceSound: 'sound_cattle_baron',
  },
]);

export const nevada05CampaignPortraitAssets: readonly string[] = Object.freeze(
  [...new Set(nevada05WaveIntros.map(({ portraitAsset }) => portraitAsset))],
);
