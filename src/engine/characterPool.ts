// ─── 角色数据池 ───
// 20+ 个预设角色，每次案件从中抽取并赋予随机属性

import type { OccupationTag } from './types';

interface CharacterTemplate {
  name: string;
  ageRange: [number, number];
  possibleOccupations: OccupationTag[];
  personalityBaseline: {
    calmness: number;
    intelligence: number;
    honesty: number;
  };
}

export const CHARACTER_POOL: CharacterTemplate[] = [
  {
    name: '陈建国', ageRange: [48, 58],
    possibleOccupations: ['退休工人', '保安', '物业经理'],
    personalityBaseline: { calmness: 0.6, intelligence: 0.4, honesty: 0.7 },
  },
  {
    name: '林小雨', ageRange: [22, 30],
    possibleOccupations: ['大学生', '护士', '记者'],
    personalityBaseline: { calmness: 0.3, intelligence: 0.7, honesty: 0.6 },
  },
  {
    name: '赵大伟', ageRange: [35, 45],
    possibleOccupations: ['程序员', '会计', '保险销售'],
    personalityBaseline: { calmness: 0.5, intelligence: 0.8, honesty: 0.5 },
  },
  {
    name: '周明辉', ageRange: [40, 55],
    possibleOccupations: ['律师', '公务员', '富商'],
    personalityBaseline: { calmness: 0.8, intelligence: 0.9, honesty: 0.2 },
  },
  {
    name: '王秀兰', ageRange: [45, 60],
    possibleOccupations: ['小商贩', '退休工人', '清洁工'],
    personalityBaseline: { calmness: 0.4, intelligence: 0.4, honesty: 0.8 },
  },
  {
    name: '吴志强', ageRange: [28, 38],
    possibleOccupations: ['外卖员', '保安', '前科犯'],
    personalityBaseline: { calmness: 0.5, intelligence: 0.3, honesty: 0.4 },
  },
  {
    name: '张美玲', ageRange: [30, 42],
    possibleOccupations: ['教师', '医生', '药剂师'],
    personalityBaseline: { calmness: 0.7, intelligence: 0.8, honesty: 0.6 },
  },
  {
    name: '刘建国', ageRange: [50, 65],
    possibleOccupations: ['退休工人', '物业经理', '公务员'],
    personalityBaseline: { calmness: 0.6, intelligence: 0.5, honesty: 0.7 },
  },
  {
    name: '孙浩', ageRange: [25, 35],
    possibleOccupations: ['警察', '律师', '记者'],
    personalityBaseline: { calmness: 0.7, intelligence: 0.7, honesty: 0.5 },
  },
  {
    name: '马丽', ageRange: [35, 48],
    possibleOccupations: ['会计', '保险销售', '公务员'],
    personalityBaseline: { calmness: 0.6, intelligence: 0.7, honesty: 0.4 },
  },
  {
    name: '黄文博', ageRange: [45, 55],
    possibleOccupations: ['富商', '律师', '医生'],
    personalityBaseline: { calmness: 0.8, intelligence: 0.9, honesty: 0.3 },
  },
  {
    name: '杨芳', ageRange: [28, 38],
    possibleOccupations: ['护士', '教师', '药剂师'],
    personalityBaseline: { calmness: 0.5, intelligence: 0.6, honesty: 0.7 },
  },
  {
    name: '徐大力', ageRange: [30, 42],
    possibleOccupations: ['保安', '外卖员', '前科犯'],
    personalityBaseline: { calmness: 0.3, intelligence: 0.3, honesty: 0.5 },
  },
  {
    name: '胡晓燕', ageRange: [24, 32],
    possibleOccupations: ['记者', '大学生', '教师'],
    personalityBaseline: { calmness: 0.4, intelligence: 0.8, honesty: 0.7 },
  },
  {
    name: '郑伟', ageRange: [38, 50],
    possibleOccupations: ['警察', '公务员', '律师'],
    personalityBaseline: { calmness: 0.7, intelligence: 0.6, honesty: 0.6 },
  },
  {
    name: '白露', ageRange: [26, 35],
    possibleOccupations: ['药剂师', '医生', '护士'],
    personalityBaseline: { calmness: 0.5, intelligence: 0.8, honesty: 0.7 },
  },
  {
    name: '钱志强', ageRange: [40, 55],
    possibleOccupations: ['小商贩', '物业经理', '保险销售'],
    personalityBaseline: { calmness: 0.6, intelligence: 0.5, honesty: 0.4 },
  },
  {
    name: '何翠花', ageRange: [50, 65],
    possibleOccupations: ['退休工人', '清洁工', '小商贩'],
    personalityBaseline: { calmness: 0.5, intelligence: 0.3, honesty: 0.8 },
  },
  {
    name: '秦飞', ageRange: [22, 30],
    possibleOccupations: ['程序员', '外卖员', '大学生'],
    personalityBaseline: { calmness: 0.4, intelligence: 0.7, honesty: 0.5 },
  },
  {
    name: '沈玉', ageRange: [32, 45],
    possibleOccupations: ['会计', '公务员', '教师'],
    personalityBaseline: { calmness: 0.7, intelligence: 0.7, honesty: 0.5 },
  },
  {
    name: '韩冰', ageRange: [28, 38],
    possibleOccupations: ['警察', '记者', '律师'],
    personalityBaseline: { calmness: 0.6, intelligence: 0.8, honesty: 0.6 },
  },
  {
    name: '冯老六', ageRange: [40, 55],
    possibleOccupations: ['流浪汉', '前科犯', '清洁工'],
    personalityBaseline: { calmness: 0.4, intelligence: 0.3, honesty: 0.3 },
  },
];

// 动机描述库
export const MOTIVE_DETAILS: Record<string, string[]> = {
  '金钱': [
    '死者欠他一笔巨款，一直没有归还的迹象',
    '他是死者人寿保险的受益人',
    '死者的遗产分配对他极为不利',
    '他急需一笔钱，而死者是唯一的障碍',
  ],
  '仇恨': [
    '死者曾毁掉他的事业和家庭',
    '多年前的一次背叛，他一直记在心里',
    '死者掌握着能毁掉他的秘密',
    '死者的存在本身，就是他痛苦的根源',
  ],
  '恐惧': [
    '死者知道他做过什么，并以此勒索他',
    '他相信死者正在策划伤害他的家人',
    '一旦死者的计划成功，他将失去一切',
    '死者无意中发现了他的秘密',
  ],
  '保护他人': [
    '死者对他的家人构成了直接威胁',
    '他不得不这样做，否则更糟糕的事情会发生',
    '有人逼他做出选择，他选了他认为最轻的方式',
    '他只想让一切停止',
  ],
  '爱情': [
    '死者夺走了他最爱的人',
    '他爱着死者的伴侣，无法忍受死者继续占有',
    '为了保护他所爱的人，死者必须消失',
    '得不到的爱，变成了无法控制的恨',
  ],
  '灭口': [
    '他无意中让死者知道了不该知道的事',
    '他们曾是同伙，但死者想自首',
    '死者发现了他的另一重身份',
    '他是唯一知道真相的人——死者知道得太多了',
  ],
  '意外升级': [
    '原本只是一次警告，但事情失去了控制',
    '争吵升级，他推了一把，死者撞在了致命的角落',
    '他以为死者只是昏过去了，但再也没有醒来',
    '一瓶酒，一把刀，一句不该说的话',
  ],
  '嫉妒': [
    '死者拥有的一切，都是他拼尽全力却得不到的',
    '他默默地恨了很多年，最终找到了机会',
    '死者的成功建立在他的失败之上',
    '凭什么？这个问题他终于用最极端的方式回答了',
  ],
};

// 表面关系库
export const SURFACE_RELATIONS = [
  '邻居', '同事', '同学', '朋友', '远亲',
  '房东/租客', '债权人', '上下级', '生意伙伴',
  '同一个小区的住户', '常去的便利店主',
  '牌友', '酒友', '从前认识的熟人',
];

// 隐藏关系库
export const HIDDEN_RELATIONS = [
  '十年前撞死过死者的妻子——事后逃逸',
  '和死者的配偶有婚外情',
  '死者曾举报他导致他入狱三年',
  '他是死者失散多年的亲兄弟',
  '死者掌握着他挪用公款的证据',
  '他才是死者孩子的亲生父亲',
  '两人曾共同犯下一起未被发现的罪行',
  '他欠了死者很大一笔人情，无法偿还',
  '死者是他年轻时犯下的某个错误的唯一知情人',
  '他和死者曾在同一家精神病院接受治疗',
  '死者曾救过他的命，如今他却希望死者去死',
  '两人有过商业合作，死者暗中出卖了他',
];