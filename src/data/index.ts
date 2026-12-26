import type { CompanionPet, ContinentTheme, UnitData } from '../types';
import { GRADE_7_UNITS } from './curriculum7';
import { GRADE_8_UNITS } from './curriculum8';
import { GRADE_9_UNITS } from './curriculum9';

export const DEFAULT_GITHUB_REPO = 'https://github.com/yeguihua19810428/China-Textbook-New';

export const CONTINENTS: ContinentTheme[] = [
  {
    id: 'meadow',
    order: 1,
    name: '轻风牧屿',
    gradeLabel: '七上 · 预备',
    subtitle: 'Starter Unit 1–3 · 问候与农场启程',
    requiredStars: 0,
    mapX: 16,
    mapY: 66,
    islandColor: '#9ED78A',
    islandEdge: '#6DA85C',
    accentColor: '#2E7D4F',
    softBg: '#EDF7E8',
    badgeText: '3 单元',
    arenaGrass: '#8BC978',
    arenaGrassAlt: '#7FBC6D',
    arenaPath: '#E8D9B5',
  },
  {
    id: 'candy-forest',
    order: 2,
    name: '蜜琥林境',
    gradeLabel: '七年级上册',
    subtitle: 'Unit 1–7 · 校园与日常冒险',
    requiredStars: 3,
    mapX: 29,
    mapY: 36,
    islandColor: '#F3B89E',
    islandEdge: '#D1896A',
    accentColor: '#B85A34',
    softBg: '#FDF2EC',
    badgeText: '7 单元',
    arenaGrass: '#A3D18E',
    arenaGrassAlt: '#95C37F',
    arenaPath: '#F1DEC7',
  },
  {
    id: 'sakura-town',
    order: 3,
    name: '桃雾小镇',
    gradeLabel: '七年级下册',
    subtitle: 'Unit 1–8 · 动物规则与四季故事',
    requiredStars: 12,
    mapX: 48,
    mapY: 64,
    islandColor: '#F4BAC7',
    islandEdge: '#D18397',
    accentColor: '#A64663',
    softBg: '#FDF0F4',
    badgeText: '8 单元',
    arenaGrass: '#B8D4A6',
    arenaGrassAlt: '#A8C796',
    arenaPath: '#F4E6E2',
  },
  {
    id: 'golden-ruins',
    order: 4,
    name: '赤沙遗城',
    gradeLabel: '八年级上册',
    subtitle: 'Unit 1–8 · 生态美食与未来规划',
    requiredStars: 24,
    mapX: 54,
    mapY: 28,
    islandColor: '#ECCB8B',
    islandEdge: '#C79B50',
    accentColor: '#9E6A14',
    softBg: '#FCF5E5',
    badgeText: '8 单元',
    arenaGrass: '#DEC88B',
    arenaGrassAlt: '#D2BB7E',
    arenaPath: '#EFE4C6',
  },
  {
    id: 'moonlight-ruins',
    order: 5,
    name: '汐月石苑',
    gradeLabel: '八年级下册',
    subtitle: 'Unit 1–8 · 自然奇观与跨文化之旅',
    requiredStars: 38,
    mapX: 70,
    mapY: 58,
    islandColor: '#B5BDE8',
    islandEdge: '#808BC4',
    accentColor: '#4A579E',
    softBg: '#EEF0FB',
    badgeText: '8 单元',
    arenaGrass: '#9FB0D6',
    arenaGrassAlt: '#92A4CC',
    arenaPath: '#DFE4F2',
  },
  {
    id: 'ice-realm',
    order: 6,
    name: '霜珀冰湾',
    gradeLabel: '九上 · 上篇',
    subtitle: 'Unit 1–4 · 变迁榜样与学习科学',
    requiredStars: 52,
    mapX: 78,
    mapY: 26,
    islandColor: '#A9DCE8',
    islandEdge: '#66A7B8',
    accentColor: '#256B7D',
    softBg: '#EAF6FA',
    badgeText: '4 单元',
    arenaGrass: '#BBDCE6',
    arenaGrassAlt: '#ACD0DC',
    arenaPath: '#EDF5F8',
  },
  {
    id: 'cloud-citadel',
    order: 7,
    name: '穹光云塔',
    gradeLabel: '九上 · 下篇',
    subtitle: 'Unit 5–8 · 创意星海与荣耀巅峰',
    requiredStars: 64,
    mapX: 90,
    mapY: 48,
    islandColor: '#F5DDA1',
    islandEdge: '#CFA64C',
    accentColor: '#8F6412',
    softBg: '#FDF7E7',
    badgeText: '4 单元',
    arenaGrass: '#C8DFC8',
    arenaGrassAlt: '#B9D3B9',
    arenaPath: '#F4ECDA',
  },
];

export const COMPANION_PETS: CompanionPet[] = [
  {
    id: 'xingli',
    name: '榛果跳',
    title: '轻风小松鼠',
    desc: '怀抱金黄榛果的小向导，每次闯关都会帮你多捡一点金币。',
    bonusType: 'EXTRA_COINS',
    bonusLabel: '金币奖励 +20%',
    unlockCoins: 0,
    primaryColor: '#D98B48',
    secondaryColor: '#F7DFB8',
    accentColor: '#8C4D1E',
    species: 'squirrel',
  },
  {
    id: 'yaya',
    name: '露叶团',
    title: '林间嫩叶宝',
    desc: '头顶缀着晨露嫩叶的小团子，守护你在冒险中多拥有一颗爱心。',
    bonusType: 'EXTRA_HEART',
    bonusLabel: '初始生命 +1',
    unlockCoins: 120,
    primaryColor: '#56A868',
    secondaryColor: '#E1F4DC',
    accentColor: '#2C693B',
    species: 'sprout',
  },
  {
    id: 'qingbai',
    name: '松羽鹿',
    title: '青涧小鹿灵',
    desc: '温和机敏的林境守护者，护盾挑战时多送一次字母提示。',
    bonusType: 'EXTRA_HINT',
    bonusLabel: '护盾提示 +1',
    unlockCoins: 240,
    primaryColor: '#5F9EA0',
    secondaryColor: '#E3F4F4',
    accentColor: '#2C5E61',
    species: 'cypress',
  },
  {
    id: 'yueling',
    name: '汐音兔',
    title: '银波垂耳兔',
    desc: '佩着星纹小铃的石苑伙伴，让每次要塞破盾掉落更多金币。',
    bonusType: 'EXTRA_COINS',
    bonusLabel: '金币奖励 +35%',
    unlockCoins: 420,
    primaryColor: '#9B89C7',
    secondaryColor: '#F0ECFA',
    accentColor: '#5A4A85',
    species: 'bell',
  },
  {
    id: 'shanhu',
    name: '琥珀狐',
    title: '赤沙小灵狐',
    desc: '奔跑敏捷的沙城旅伴，为你带来额外爱心与满满勇气。',
    bonusType: 'EXTRA_HEART',
    bonusLabel: '初始生命 +1',
    unlockCoins: 650,
    primaryColor: '#CF674C',
    secondaryColor: '#FCE9E3',
    accentColor: '#873621',
    species: 'fox',
  },
  {
    id: 'yunlong',
    name: '穹星龙',
    title: '云塔小幼龙',
    desc: '栖息在穹光云塔的守护幼龙，护盾要塞额外赠送两次提示。',
    bonusType: 'EXTRA_HINT',
    bonusLabel: '护盾提示 +2',
    unlockCoins: 980,
    primaryColor: '#D6A138',
    secondaryColor: '#FDF3D7',
    accentColor: '#825B11',
    species: 'dragon',
  },
];

export const BUILTIN_UNITS: UnitData[] = [
  ...GRADE_7_UNITS,
  ...GRADE_8_UNITS,
  ...GRADE_9_UNITS,
];

export interface RepoTextbookRef {
  gradeLabel: string;
  fileName: string;
  pages: number;
  sizeLabel: string;
  githubUrl: string;
  kebiaoUrl: string;
}

export const REPO_TEXTBOOK_REFS: RepoTextbookRef[] = [
  {
    gradeLabel: '七年级上册',
    fileName: '英语七年级上册·人教版.pdf',
    pages: 138,
    sizeLabel: '18 MB',
    githubUrl: 'https://github.com/yeguihua19810428/China-Textbook-New/blob/main/%E5%88%9D%E4%B8%AD/%E8%8B%B1%E8%AF%AD/%E4%BA%BA%E6%95%99%E7%89%88/%E8%8B%B1%E8%AF%AD%E4%B8%83%E5%B9%B4%E7%BA%A7%E4%B8%8A%E5%86%8C%C2%B7%E4%BA%BA%E6%95%99%E7%89%88.pdf',
    kebiaoUrl: 'https://www.kebiao.org/textbooks/ed_600fc96aca5a7c702986',
  },
  {
    gradeLabel: '七年级下册',
    fileName: '英语七年级下册·人教版.pdf',
    pages: 130,
    sizeLabel: '19 MB',
    githubUrl: 'https://github.com/yeguihua19810428/China-Textbook-New/blob/main/%E5%88%9D%E4%B8%AD/%E8%8B%B1%E8%AF%AD/%E4%BA%BA%E6%95%99%E7%89%88/%E8%8B%B1%E8%AF%AD%E4%B8%83%E5%B9%B4%E7%BA%A7%E4%B8%8B%E5%86%8C%C2%B7%E4%BA%BA%E6%95%99%E7%89%88.pdf',
    kebiaoUrl: 'https://www.kebiao.org/textbooks/ed_fcc8f13544f60ac83228',
  },
  {
    gradeLabel: '八年级上册',
    fileName: '英语八年级上册·人教版.pdf',
    pages: 150,
    sizeLabel: '27 MB',
    githubUrl: 'https://github.com/yeguihua19810428/China-Textbook-New/blob/main/%E5%88%9D%E4%B8%AD/%E8%8B%B1%E8%AF%AD/%E4%BA%BA%E6%95%99%E7%89%88/%E8%8B%B1%E8%AF%AD%E5%85%AB%E5%B9%B4%E7%BA%A7%E4%B8%8A%E5%86%8C%C2%B7%E4%BA%BA%E6%95%99%E7%89%88.pdf',
    kebiaoUrl: 'https://www.kebiao.org/textbooks/ed_46a4e4df6fd1edee4185',
  },
  {
    gradeLabel: '八年级下册',
    fileName: '英语八年级下册·人教版.pdf',
    pages: 154,
    sizeLabel: '19 MB',
    githubUrl: 'https://github.com/yeguihua19810428/China-Textbook-New/blob/main/%E5%88%9D%E4%B8%AD/%E8%8B%B1%E8%AF%AD/%E4%BA%BA%E6%95%99%E7%89%88/%E8%8B%B1%E8%AF%AD%E5%85%AB%E5%B9%B4%E7%BA%A7%E4%B8%8B%E5%86%8C%C2%B7%E4%BA%BA%E6%95%99%E7%89%88.pdf',
    kebiaoUrl: 'https://www.kebiao.org/textbooks/ed_1684bcee616768e03a75',
  },
  {
    gradeLabel: '九年级上册',
    fileName: '英语九年级上册·人教版.pdf',
    pages: 142,
    sizeLabel: '23 MB',
    githubUrl: 'https://github.com/yeguihua19810428/China-Textbook-New/blob/main/%E5%88%9D%E4%B8%AD/%E8%8B%B1%E8%AF%AD/%E4%BA%BA%E6%95%99%E7%89%88/%E8%8B%B1%E8%AF%AD%E4%B9%9D%E5%B9%B4%E7%BA%A7%E4%B8%8A%E5%86%8C%C2%B7%E4%BA%BA%E6%95%99%E7%89%88.pdf',
    kebiaoUrl: 'https://www.kebiao.org/textbooks/ed_e0fadc639066b4710fce',
  },
];

export function getContinentById(id: string): ContinentTheme {
  return CONTINENTS.find((c) => c.id === id) ?? CONTINENTS[0];
}

export function getPetById(id: string): CompanionPet {
  return COMPANION_PETS.find((p) => p.id === id) ?? COMPANION_PETS[0];
}

export function getAllUnits(customUnits: UnitData[] = []): UnitData[] {
  if (!customUnits || customUnits.length === 0) return BUILTIN_UNITS;
  return [...BUILTIN_UNITS, ...customUnits];
}
