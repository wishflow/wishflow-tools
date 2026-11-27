import type { CampaignWaveIntro, LocalizedCampaignCopy } from './cow-gulch-wave-intros';

export type Nevada03DialogueResource =
  | 'T_CAMPAIGN_43_1'
  | 'T_CAMPAIGN_43_2'
  | 'T_CAMPAIGN_43_3'
  | 'T_CAMPAIGN_43_4'
  | 'T_CAMPAIGN_43_5'
  | 'T_CAMPAIGN_43_6';

export interface Nevada03WaveIntro extends CampaignWaveIntro {
  dialogueResource: Nevada03DialogueResource;
}

const gambler: LocalizedCampaignCopy = Object.freeze({ en: 'Gambler', zh: '赌徒' });
const pedro: LocalizedCampaignCopy = Object.freeze({ en: 'Pedro', zh: '佩德罗' });
const pyromaniac: LocalizedCampaignCopy = Object.freeze({ en: 'Pyromaniac', zh: '纵火狂' });
const boss: LocalizedCampaignCopy = Object.freeze({ en: 'Boss', zh: '头目' });

/** APK English dialogue and portrait references; Chinese lines are project translations. */
const waveIntros: Nevada03WaveIntro[] = [
  {
    waveNumber: 1,
    dialogueResource: 'T_CAMPAIGN_43_1',
    speaker: gambler,
    text: { en: 'Gamble with me and win something awesome!', zh: '和我赌一把，赢点好东西！' },
    portraitAsset: 'portrait_gambler',
  },
  {
    waveNumber: 2,
    dialogueResource: 'T_CAMPAIGN_43_2',
    speaker: gambler,
    text: { en: 'One more round? I bet those settlers in the east wanna play.', zh: '再来一局？我敢打赌，东边那些移民也想玩。' },
    portraitAsset: 'portrait_gambler',
  },
  {
    waveNumber: 3,
    dialogueResource: 'T_CAMPAIGN_43_3',
    speaker: pedro,
    text: { en: '"Damn, I\'m out of money."', zh: '“该死，我没钱了。”' },
    portraitAsset: 'portrait_pedro',
  },
  {
    waveNumber: 4,
    dialogueResource: 'T_CAMPAIGN_43_4',
    speaker: pyromaniac,
    text: { en: '"Don\'t worry, we can get more gold from the settlers."', zh: '“别担心，我们可以从那些移民身上再弄些金子。”' },
    portraitAsset: 'portrait_pyromaniac',
  },
  {
    waveNumber: 5,
    dialogueResource: 'T_CAMPAIGN_43_5',
    speaker: gambler,
    text: { en: 'Oh, look at all the shiny stuff. I bet we can steal it!', zh: '哇，看看这些闪闪发亮的东西！我敢打赌我们能把它们偷走！' },
    portraitAsset: 'portrait_gambler',
  },
  {
    waveNumber: 6,
    dialogueResource: 'T_CAMPAIGN_43_6',
    speaker: boss,
    text: { en: '"Bah, they are cheating here! I\'ll go to Las Vegas!"', zh: '“呸，他们在这里作弊！我去拉斯维加斯！”' },
    portraitAsset: 'oregon_dakota_portrait_boss',
  },
];

export const nevada03WaveIntros: readonly Nevada03WaveIntro[] = Object.freeze(
  waveIntros.map((intro) => Object.freeze(intro)),
);

export const nevada03CampaignPortraitAssets: readonly string[] = Object.freeze(
  [...new Set(nevada03WaveIntros.map(({ portraitAsset }) => portraitAsset))],
);
