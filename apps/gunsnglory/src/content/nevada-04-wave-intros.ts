import type { CampaignWaveIntro, LocalizedCampaignCopy } from './cow-gulch-wave-intros';

export type Nevada04DialogueResource =
  | 'T_CAMPAIGN_44_1'
  | 'T_CAMPAIGN_44_2'
  | 'T_CAMPAIGN_44_3'
  | 'T_CAMPAIGN_44_4'
  | 'T_CAMPAIGN_44_5'
  | 'T_CAMPAIGN_44_6'
  | 'T_CAMPAIGN_44_7'
  | 'T_CAMPAIGN_44_8'
  | 'T_CAMPAIGN_44_9';

export interface Nevada04WaveIntro extends CampaignWaveIntro {
  dialogueResource: Nevada04DialogueResource;
}

const calamity: LocalizedCampaignCopy = Object.freeze({ en: 'Calamity', zh: '卡拉米蒂' });
const geezer: LocalizedCampaignCopy = Object.freeze({ en: 'Geezer', zh: '老家伙' });
const indian: LocalizedCampaignCopy = Object.freeze({ en: 'Indian', zh: '印第安战士' });
const settlers: LocalizedCampaignCopy = Object.freeze({ en: 'Settlers', zh: '拓荒者' });
const pedro: LocalizedCampaignCopy = Object.freeze({ en: 'Pedro', zh: '佩德罗' });
const deserter: LocalizedCampaignCopy = Object.freeze({ en: 'Deserter', zh: '逃兵' });
const pyromaniac: LocalizedCampaignCopy = Object.freeze({ en: 'Pyromaniac', zh: '纵火狂' });
const boss: LocalizedCampaignCopy = Object.freeze({ en: 'Boss', zh: '头目' });

/** APK campaign strings and GameDesignWaves portrait references; speaker names follow the portrait identity. */
export const nevada04WaveIntros: readonly Nevada04WaveIntro[] = Object.freeze([
  {
    waveNumber: 1,
    dialogueResource: 'T_CAMPAIGN_44_1',
    speaker: calamity,
    text: {
      en: 'This valley is the perfect hunting ground for settlers, and there are already some of them to the north.',
      zh: '这座山谷是狩猎拓荒者的绝佳地点，北边已经有一些人了。',
    },
    portraitAsset: 'oregon_dakota_portrait_calamity',
  },
  {
    waveNumber: 2,
    dialogueResource: 'T_CAMPAIGN_44_2',
    speaker: geezer,
    text: {
      en: 'Good shot, girlie, but can you hit those to the south as well?',
      zh: '枪法不错，小姑娘，不过你也能打中南边那些人吗？',
    },
    portraitAsset: 'oregon_dakota_portrait_geezer',
  },
  {
    waveNumber: 3,
    dialogueResource: 'T_CAMPAIGN_44_3',
    speaker: indian,
    text: {
      en: 'This is a place of great power, the settlers must no pass!',
      zh: '这里是充满力量的地方，拓荒者绝不能通过！',
    },
    portraitAsset: 'portrait_indian',
  },
  {
    waveNumber: 4,
    dialogueResource: 'T_CAMPAIGN_44_4',
    speaker: settlers,
    text: {
      en: '"Wasn\'t it nice from the captain to drop us off here? Though it does look kind of dry around here."',
      zh: '“船长真好，把我们送到了这里。不过这附近看起来有点干旱。”',
    },
    portraitAsset: 'portrait_settlers',
  },
  {
    waveNumber: 5,
    dialogueResource: 'T_CAMPAIGN_44_5',
    speaker: pedro,
    text: {
      en: '"Dry? We just have to blow up that dam and you\'ll never again complain that it\'s dry."',
      zh: '“干旱？我们只要炸掉那座水坝，你以后就再也不会抱怨干旱了。”',
    },
    portraitAsset: 'portrait_pedro',
  },
  {
    waveNumber: 6,
    dialogueResource: 'T_CAMPAIGN_44_6',
    speaker: deserter,
    text: {
      en: '"Ready to intercept these gold wagons, sir! Can\'t wait to get my share!"',
      zh: '“长官，我准备好拦截这些运金马车了！真想快点分到我的那份！”',
    },
    portraitAsset: 'portrait_deserter',
  },
  {
    waveNumber: 7,
    dialogueResource: 'T_CAMPAIGN_44_7',
    speaker: pedro,
    text: {
      en: 'Me too! Damn, I need some drinks and some fireworks from our new friends.',
      zh: '我也是！见鬼，我得从新朋友那里弄些酒和烟花。',
    },
    portraitAsset: 'portrait_pedro',
  },
  {
    waveNumber: 8,
    dialogueResource: 'T_CAMPAIGN_44_8',
    speaker: pyromaniac,
    text: {
      en: '"Yes! I can\'t wait to blow up more stuff with my rockets!"',
      zh: '“太好了！我等不及要用火箭炸更多东西了！”',
    },
    portraitAsset: 'portrait_pyromaniac',
  },
  {
    waveNumber: 9,
    dialogueResource: 'T_CAMPAIGN_44_9',
    speaker: boss,
    text: {
      en: '"Don\'t let them touch my gold! I want to take a bath in it."',
      zh: '“别让他们碰我的金子！我要在金子里洗澡。”',
    },
    portraitAsset: 'oregon_dakota_portrait_boss',
  },
]);

export const nevada04CampaignPortraitAssets: readonly string[] = Object.freeze(
  [...new Set(nevada04WaveIntros.map(({ portraitAsset }) => portraitAsset))],
);
