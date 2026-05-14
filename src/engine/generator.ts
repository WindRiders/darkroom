// ─── 核心：案件生成器 ───
// 从模板 + 角色池 + 随机种子生成完整案件

import type { Case, Character, Clue, Victim, CaseTemplateId, OccupationTag, MotiveType } from './types';
import { CASE_TEMPLATES, type CaseTemplateConfig } from './templates';
import { CHARACTER_POOL, MOTIVE_DETAILS, SURFACE_RELATIONS, HIDDEN_RELATIONS } from './characterPool';

// ─── 工具函数 ───

function rand(a: number, b: number): number {
  return Math.floor(Math.random() * (b - a + 1)) + a;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function weightedPick<T extends string>(weights: Partial<Record<T, number>>): T {
  const entries = Object.entries(weights) as [T, number][];
  const total = entries.reduce((s, [, w]) => s + (w as number), 0);
  let r = Math.random() * total;
  for (const [key, weight] of entries) {
    r -= weight as number;
    if (r <= 0) return key;
  }
  return entries[0][0];
}

function pickRandomMotiveDetail(motive: MotiveType): string {
  const pool = MOTIVE_DETAILS[motive];
  if (!pool) return '原因不明';
  return pick(pool);
}

// ─── 地点与时间生成 ───

const LOCATIONS = [
  '城南老旧小区 3号楼 402室',
  '城东新城区 幸福花园 7栋 1501室',
  '市中心 锦华大厦 21楼 律师事务所',
  '城北 废弃工厂 地下仓库',
  '城西 城中村 出租屋 201号',
  '学校 教师宿舍楼 3单元 502室',
  '临街 商铺二楼 仓库隔间',
  '城郊 别墅区 12号',
  '医院 住院部 7楼 走廊尽头',
  '写字楼 18层 创业公司办公室',
  '火车站附近 廉价旅馆 308房',
  '菜市场后巷 海鲜仓库',
  '图书馆 地下档案室',
  '公园人工湖边 观景亭',
  '老旧电影院 放映室',
  '地铁终点站 员工休息室',
];

const TIME_PATTERNS = [
  '深夜23:30左右',
  '凌晨2:00至4:00之间',
  '傍晚18:30前后',
  '清晨5:45',
  '午休时间12:30',
  '周五深夜至周六凌晨',
  '周日午后14:00',
  '暴雨夜 22:15',
  '元旦前夜 23:50',
  '周一清晨 6:20',
];

const CAUSES = [
  '钝器击打头部致死',
  '颈部受压导致机械性窒息',
  '高处坠落，内脏破裂',
  '锐器刺穿心脏',
  '急性中毒，毒物种类待鉴定',
  '头部撞击硬物导致颅内出血',
  '溺水，肺部大量积水',
  '电击导致心脏骤停',
  '失血过多——伤口未及时处理',
  '一氧化碳中毒',
];

const VICTIM_BACKGROUNDS = [
  '在邻居/同事眼里是个普通但有些孤僻的人。最近似乎遇到了什么麻烦事，但没人知道具体原因。',
  '表面上一切正常。存款不多但够用，社交圈很小。直到出事前一周，突然开始频繁外出。',
  '性格温和，从不与人争执。但这种"温和"在有些人看来更像是软弱——或者说，伪装。',
  '最近刚换了工作。新同事说ta看起来心事重重，但都没往深处想。',
  '在小区里住了十年，认识所有人——但没人真正了解ta。出事前三天，邻居听到ta在电话里激烈争吵。',
  '生活规律得像钟表。每天早上7点出门，晚上6点回家。这种规律在出事前一周被打破了。',
  '人缘不错但交情不深。有一个保持联系的前任，有几个偶尔聚餐的朋友。没人知道ta的银行账户里有八十万来历不明的存款。',
  '最近刚离婚。同事说ta看起来反而轻松了，但家人觉得ta在强撑。出事前最后一次露面是在超市买了整整一周的食物——像是准备不出门了。',
];

// ─── 角色生成 ───

function generateCharacters(
  template: CaseTemplateConfig,
  victimName: string,
  victimOccupation: OccupationTag,
): Character[] {
  // 从角色池中随机抽取（排除与死者同名）
  const pool = shuffle(
    CHARACTER_POOL.filter(c => c.name !== victimName)
  );
  const selected = pool.slice(0, template.suspectCount);

  // 分配角色身份
  const indices = shuffle([...Array(selected.length).keys()]);
  const killerIdx = indices[0];
  const framedIdx = template.hasFramedVictim ? indices[1] : -1;
  const accompliceIdx = template.hasAccomplice ? indices[2] : -1;

  // 为每个角色分配动机（确保凶手和被陷害者的动机不同）
  const killerMotive = weightedPick(template.motiveWeights);
  let remainingMotives: MotiveType[] = [];
  // 其余角色随机分配动机
  const allMotives: MotiveType[] = ['金钱', '仇恨', '恐惧', '保护他人', '爱情', '灭口', '意外升级', '嫉妒'];
  for (const m of allMotives) {
    if (m !== killerMotive) remainingMotives.push(m);
  }
  remainingMotives = shuffle(remainingMotives);

  return selected.map((tpl, i) => {
    const occupation = pick(tpl.possibleOccupations.filter(o => o !== victimOccupation));
    const isGuilty = i === killerIdx;
    const isFramed = i === framedIdx;
    const isAccomplice = i === accompliceIdx;
    const motive = isGuilty ? killerMotive : remainingMotives[i % remainingMotives.length];

    const surfaceRel = pick(SURFACE_RELATIONS.filter(r => !r.includes('同事') || occupation === victimOccupation));
    const hiddenRel = pick(HIDDEN_RELATIONS);

    return {
      id: `char_${i}`,
      name: tpl.name,
      age: rand(tpl.ageRange[0], tpl.ageRange[1]),
      occupation,
      relationships: [
        {
          surface: surfaceRel,
          hidden: hiddenRel,
          revealed: false,
        },
      ],
      motive,
      motiveDetail: pickRandomMotiveDetail(motive),
      personality: {
        calmness: clamp(tpl.personalityBaseline.calmness + (Math.random() - 0.5) * 0.4, 0, 1),
        intelligence: clamp(tpl.personalityBaseline.intelligence + (Math.random() - 0.5) * 0.4, 0, 1),
        honesty: clamp(tpl.personalityBaseline.honesty + (Math.random() - 0.5) * 0.4, 0, 1),
      },
      testimonyGaps: isGuilty ? rand(2, 5) / 10 : rand(0, 3) / 10,
      isGuilty,
      isAccomplice,
      isFramed,
      testimony: '',
      realStory: '',
    };
  });
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

// ─── 线索生成 ───

function generateClues(
  template: CaseTemplateConfig,
  characters: Character[],
  victim: Victim,
  difficulty: number,
): Clue[] {
  const clues: Clue[] = [];
  let clueId = 0;

  const killer = characters.find(c => c.isGuilty)!;
  const framed = characters.find(c => c.isFramed);
  const accomplice = characters.find(c => c.isAccomplice);

  // 1. 现场物证（通用）
  clues.push({
    id: `clue_${clueId++}`,
    type: '法医报告',
    title: '法医初步报告',
    description: `${victim.name}，${victim.age}岁，死因为${victim.causeOfDeath}。死亡时间约为${victim.foundAt}。体表无防御伤，但……（详情待进一步检验）。`,
    source: '现场',
    reveals: [],
    contradicts: [],
    supports: [],
    isKey: false,
    isMisleading: false,
    unlocked: true,
    tags: ['基础信息'],
  });

  // 2. 现场照片
  clues.push({
    id: `clue_${clueId++}`,
    type: '照片',
    title: '案发现场照片',
    description: `现场拍摄的照片。${victim.name}倒在地上/床上/桌旁，周围环境看起来${Math.random() > 0.5 ? '相当整洁' : '一片狼藉'}。值得注意的是，${Math.random() > 0.5 ? '死者右手紧握' : '死者身下压着什么'}……`,
    source: '现场',
    reveals: [],
    contradicts: [],
    supports: [],
    isKey: false,
    isMisleading: false,
    unlocked: true,
    tags: ['现场'],
  });

// 3. 个人线索 — 指向每个嫌疑人
  for (const ch of characters) {
    const isKiller = ch.isGuilty;
    const isFramed = ch.isFramed;

    // 表面线索（是否直接解锁取决于难度）
    const shouldUnlock = difficulty <= 2 ? Math.random() > 0.2 : Math.random() > (0.3 + difficulty * 0.1);
    const surfaceClue: Clue = {
      id: `clue_${clueId++}`,
      type: pick(['证词', '物证', '文件', '通讯记录']),
      title: `${ch.name}的相关线索`,
      description: isFramed
        ? `${ch.name}的指纹出现在${victim.name}的家中。${ch.name}的银行记录显示近期有大额异常转账。所有表面证据都指向${ch.name}。`
        : isKiller
          ? `${ch.name}声称案发时在家睡觉，但没有目击证人。${ch.name}与${victim.name}之间似乎存在${ch.relationships[0].surface}关系。`
          : `${ch.name}的不在场证明看起来基本可信。${ch.name}提到了一些关于${victim.name}的日常习惯，似乎很了解死者。`,
      source: ch.id,
      reveals: [ch.id],
      contradicts: [],
      supports: [],
      isKey: false,
      isMisleading: isFramed,
      unlocked: shouldUnlock,
      tags: isFramed ? ['可疑', '关键'] : ['待确认'],
    };
    clues.push(surfaceClue);

    // 深度线索
    const deepClue: Clue = {
      id: `clue_${clueId++}`,
      type: pick(['通讯记录', '文件', '物证', '财务记录']),
      title: `${ch.name}的隐藏信息`,
      description: isKiller
        ? `${ch.name}的通讯记录显示案发前频繁联系一个未知号码。搜索其住所发现一份未寄出的信，内容令人不安。这似乎和${ch.relationships[0].hidden}有关。`
        : isFramed
          ? `${ch.name}的转账记录显示，那笔"可疑转账"实际上是定期给母亲的赡养费。有人刻意伪造了${ch.name}的在场证据——指纹的位置很不自然。`
          : `${ch.name}似乎对${victim.name}隐瞒了什么。一条旧短信显示双方曾有过激烈争吵。但${ch.name}刻意回避了这个问题。`,
      source: ch.id,
      reveals: [ch.id],
      contradicts: isFramed ? [surfaceClue.id] : [],
      supports: [],
      isKey: isKiller || isFramed,
      isMisleading: false,
      unlocked: false,
      prerequisite: surfaceClue.id,
      tags: isKiller ? ['关键', '隐藏'] : isFramed ? ['关键', '矛盾'] : ['隐藏'],
    };
    clues.push(deepClue);
  }

  // 4. 关键物证（指向真凶）
  const keyClue: Clue = {
    id: `clue_${clueId++}`,
    type: '物证',
    title: '决定性证据',
    description: template.id === 'no_killer'
      ? `一封${victim.name}亲笔写的遗书藏在书桌夹层里。里面详细描述了这场"表演"的每一个步骤，以及为什么要让这些人成为"凶手"。`
      : `在${victim.name}的指甲缝里提取到了不属于死者的皮肤组织。DNA比对结果指向${killer.name}。但还有一个细节——伤口的形成方式和${killer.name}描述的情况完全不符。`,
    source: '现场',
    reveals: template.id === 'no_killer' ? [] : [killer.id],
    contradicts: template.id === 'no_killer'
      ? characters.filter(c => c.isGuilty || c.isFramed).map(c => `clue_${clues.findIndex(cl => cl.source === c.id)}`)
      : [],
    supports: [],
    isKey: true,
    isMisleading: false,
    unlocked: false,
    prerequisite: clues.find(c => c.type === '法医报告')?.id,
    tags: ['关键', '决定性'],
  };
  clues.push(keyClue);

  // 5. 模板特定线索
  if (template.id === 'locked_room') {
    clues.push({
      id: `clue_${clueId++}`,
      type: '物证',
      title: '门锁分析报告',
      description: '门锁从内部反锁，但锁芯有细微划痕——说明有人用工具从外面操作过锁芯。这需要专业技能。在嫌疑人中，有谁具备这样的能力？',
      source: '现场',
      reveals: [],
      contradicts: [],
      supports: [],
      isKey: true,
      isMisleading: false,
      unlocked: false,
      prerequisite: 'clue_0',
      tags: ['关键', '密室'],
    });
  }

  if (template.id === 'accident_murder' && accomplice) {
    clues.push({
      id: `clue_${clueId++}`,
      type: '证词',
      title: '目击者的矛盾陈述',
      description: `${accomplice.name}说自己在事发时听到了尖叫声然后打了120。但通话记录显示，120的呼叫时间比尖叫声的时间早了3分钟。${accomplice.name}在撒谎——或者说，在替谁掩饰。`,
      source: accomplice.id,
      reveals: [accomplice.id],
      contradicts: [clues.find(c => c.source === accomplice.id && c.type === '证词')?.id || ''],
      supports: [],
      isKey: true,
      isMisleading: false,
      unlocked: false,
      tags: ['关键', '矛盾'],
    });
  }

  if (template.id === 'scapegoat' && framed) {
    clues.push({
      id: `clue_${clueId++}`,
      type: '文件',
      title: '伪造证据的源头',
      description: `${framed.name}的"指纹"是在案发后24小时内被放置到现场的。指纹提取用的粉末品牌很特殊，只有特定职业的人才会使用。逆向追踪指纹的来源——这是内部人员干的。`,
      source: framed.id,
      reveals: [framed.id],
      contradicts: [clues.find(c => c.source === framed.id && c.isMisleading)?.id || ''],
      supports: [],
      isKey: true,
      isMisleading: false,
      unlocked: false,
      tags: ['关键', '反转'],
    });
  }

  if (template.id === 'poison') {
    clues.push({
      id: `clue_${clueId++}`,
      type: '法医报告',
      title: '毒理学详细报告',
      description: `毒物为慢性累积性毒素，非一次性摄入。法医在死者的胃内容物中检测到该毒素每周至少摄入三次，持续至少七天。这意味着凶手需要持续接触死者的饮食。`,
      source: '现场',
      reveals: [],
      contradicts: [],
      supports: [],
      isKey: true,
      isMisleading: false,
      unlocked: false,
      prerequisite: 'clue_0',
      tags: ['关键', '毒物'],
    });
    clues.push({
      id: `clue_${clueId++}`,
      type: '文件',
      title: '伪造的医疗记录',
      description: framed
        ? `${framed.name}的医疗记录显示他对该毒物成分严重过敏。但药房记录显示，${framed.name}去年曾购买过含有该成分的药品。过敏记录是伪造的——有人想让${framed.name}看起来像凶手。`
        : '一份医疗记录显示嫌疑人对该毒物成分过敏——但这份记录被修改过。',
      source: framed?.id || '现场',
      reveals: framed ? [framed.id] : [],
      contradicts: [],
      supports: [],
      isKey: true,
      isMisleading: false,
      unlocked: false,
      tags: ['关键', '伪造'],
    });
  }

  if (template.id === 'kidnapping' && accomplice) {
    clues.push({
      id: `clue_${clueId++}`,
      type: '通讯记录',
      title: '绑匪的内部通讯',
      description: `赎金交付时间前2小时，有两通加密电话在绑匪之间交换。技术分析还原了部分内容：一个人说"按计划"，另一个人回答"他知道太多了"。对话在赎金交付后中断——再也没有恢复。`,
      source: accomplice.id,
      reveals: [accomplice.id],
      contradicts: [],
      supports: [],
      isKey: true,
      isMisleading: false,
      unlocked: false,
      tags: ['关键', '通讯'],
    });
    clues.push({
      id: `clue_${clueId++}`,
      type: '物证',
      title: '囚禁地点的个人物品',
      description: `在囚禁地点发现了一件不属于死者的个人物品——一枚刻有名字缩写的戒指。缩写与${accomplice.name}的名字匹配。这不是失误，这是赎金之外的另一个故事。`,
      source: accomplice.id,
      reveals: [accomplice.id],
      contradicts: [],
      supports: [],
      isKey: true,
      isMisleading: false,
      unlocked: false,
      tags: ['关键', '身份暴露'],
    });
  }

  if (template.id === 'missing_person' && framed) {
    clues.push({
      id: `clue_${clueId++}`,
      type: '照片',
      title: '墓地异常痕迹',
      description: `${framed.name}的家族墓地上有近期翻动的痕迹。墓地管理员说没有人预约过施工，但监控显示一辆无牌面包车在深夜停留过。挖掘后发现了一个不属于这个墓地的物品。`,
      source: framed.id,
      reveals: [framed.id],
      contradicts: [],
      supports: [],
      isKey: true,
      isMisleading: false,
      unlocked: false,
      tags: ['关键', '隐藏地点'],
    });
    clues.push({
      id: `clue_${clueId++}`,
      type: '文件',
      title: '失踪者的秘密计划',
      description: `${victim.name}的电脑里发现了一份加密文件。解密后显示，${victim.name}曾计划与某人"一起离开"，护照和签证已办理完毕。但计划日期是失踪前一周——这说明计划被推迟了，或者说被劫持了。`,
      source: '现场',
      reveals: [],
      contradicts: [],
      supports: [],
      isKey: true,
      isMisleading: false,
      unlocked: false,
      tags: ['关键', '计划'],
    });
  }

  if (template.id === 'frame_up' && framed) {
    clues.push({
      id: `clue_${clueId++}`,
      type: '文件',
      title: '替罪羊的另一桩罪行',
      description: `${framed.name}的加密文件夹里发现了另一组证据——和本案无关，但足以让${framed.name}坐五年牢。有人知道这件事，并在案发前三天给${framed.name}发了一条威胁信息："按我说的做，不然你的事会被所有人知道。"信息发送者的号码是加密的——但技术手段能追踪到。`,
      source: framed.id,
      reveals: [framed.id],
      contradicts: [],
      supports: [],
      isKey: true,
      isMisleading: false,
      unlocked: false,
      tags: ['关键', '胁迫'],
    });
    clues.push({
      id: `clue_${clueId++}`,
      type: '通讯记录',
      title: '加密威胁的来源',
      description: `追溯那条威胁信息的发送来源，使用的是境外一次性号码。但购买该号码的信用卡——是一个本地人的名字。追踪消费记录：同一天，同一张信用卡还在${victim.name}家附近的便利店消费过。现在你知道谁在${framed.name}身后了。`,
      source: '现场',
      reveals: [],
      contradicts: [clues.find(c => c.source === framed.id && c.isMisleading)?.id || ''],
      supports: [],
      isKey: true,
      isMisleading: false,
      unlocked: false,
      prerequisite: clues.find(c => c.title === '替罪羊的另一桩罪行')?.id,
      tags: ['关键', '源头'],
    });
  }

  if (template.id === 'cold_case') {
    clues.push({
      id: `clue_${clueId++}`,
      type: '法医报告',
      title: '二十年前的尸检报告（新解读）',
      description: `当年的尸检报告被重新审查。新技术发现了当年遗漏的关键信息：${victim.name}的衣物纤维中有一种罕见的工业材料——二十年前只有一家工厂使用。而记录显示，${killer.name}当时正是该工厂的员工。这个连接，当时被忽略了。`,
      source: '现场',
      reveals: [killer.id],
      contradicts: [],
      supports: [],
      isKey: true,
      isMisleading: false,
      unlocked: false,
      prerequisite: 'clue_0',
      tags: ['关键', '新证据'],
    });
    clues.push({
      id: `clue_${clueId++}`,
      type: '证词',
      title: '被遗忘的目击者',
      description: `当年的调查记录中有一个名叫"小何"的目击者——一个11岁的孩子，住在案发现场隔壁。他说"看到过一个叔叔在深夜从死者家走出来"。调查员认为孩子在编故事，没有采信。如今"小何"31岁，记忆依然清晰。重新访谈——他能描述出那个人走路的方式。`,
      source: '现场',
      reveals: [killer.id],
      contradicts: [],
      supports: [],
      isKey: true,
      isMisleading: false,
      unlocked: false,
      tags: ['关键', '目击'],
    });
  }

  if (template.id === 'suicide_staged' && framed) {
    clues.push({
      id: `clue_${clueId++}`,
      type: '法医报告',
      title: '自杀痕迹的矛盾',
      description: `${victim.name}是右撇子，但致命伤口的角度表明是用左手造成的。法医还在${victim.name}的体内检测到了超出治疗剂量的镇静剂——这是有人先让${victim.name}失去反抗能力，然后布置了现场。`,
      source: '现场',
      reveals: [],
      contradicts: [],
      supports: [],
      isKey: true,
      isMisleading: false,
      unlocked: false,
      prerequisite: 'clue_0',
      tags: ['关键', '矛盾'],
    });
    clues.push({
      id: `clue_${clueId++}`,
      type: '财务记录',
      title: '保险受益人变更',
      description: `${victim.name}的人寿保险在死亡前48小时被修改——受益人从家属变成了一个"朋友"。而这个"朋友"的名字在保险公司的记录里查不到——因为这是一个假身份。追踪到真正操作保险变更的人：${framed.name}。但${framed.name}说自己只是"帮忙"——被一个人委托的。那个人是谁？`,
      source: framed.id,
      reveals: [framed.id],
      contradicts: [],
      supports: [],
      isKey: true,
      isMisleading: false,
      unlocked: false,
      tags: ['关键', '动机'],
    });
  }

  if (template.id === 'chain_reaction' && accomplice) {
    // 生成第二个死者的名字
    const v2Tpl = pick(CHARACTER_POOL.filter(c => c.name !== victim.name));
    const victim2Name = v2Tpl.name;
    clues.push({
      id: `clue_${clueId++}`,
      type: '物证',
      title: '第二死者的手机',
      description: `${victim2Name}的手机在死亡前30分钟发送了最后一条信息："我知道是他。"接收者是一个加密号码。但手机相册里有一张模糊的照片——拍摄的是第一死者的随身物品，其中一样东西在尸体被发现时已经不见了。有人取走了它。这个东西是什么？`,
      source: '现场',
      reveals: [],
      contradicts: [],
      supports: [],
      isKey: true,
      isMisleading: false,
      unlocked: false,
      tags: ['关键', '临终信息'],
    });
    clues.push({
      id: `clue_${clueId++}`,
      type: '财务记录',
      title: '勒索证据',
      description: `${victim2Name}的银行账户在第一个死者死亡后第二天收到了一笔5万元的转账。转账人：${accomplice.name}。备注是"最后一次"。同时${accomplice.name}的通话记录显示，转账前后他和${killer.name}通了三次电话。这不是勒索——这是两个人合伙掩盖，结果一个人被处理了。`,
      source: accomplice.id,
      reveals: [accomplice.id, killer.id],
      contradicts: [],
      supports: [],
      isKey: true,
      isMisleading: false,
      unlocked: false,
      tags: ['关键', '金钱链'],
    });
  }

  return clues;
}

// ─── 证词生成 ───

function generateTestimonies(characters: Character[], victim: Victim, template: CaseTemplateConfig): void {
  for (const ch of characters) {
    if (ch.isGuilty && template.id !== 'no_killer') {
      ch.testimony =
        `我那天晚上一直在家。看了会儿电视就睡了，什么都没听到。我和${victim.name}只是${ch.relationships[0].surface}，没什么特别的。`;
      ch.realStory =
        `我去了${victim.name}的家。我们发生了激烈的争吵——关于${ch.motiveDetail}。事情失控了。我不是故意的，但现在已经不重要了。`;
    } else if (ch.isFramed) {
      ch.testimony =
        `我是被陷害的！我承认我和${victim.name}之间有一些过节，但我绝没有杀人。有人故意把证据放在那里——你们必须相信我！`;
      ch.realStory =
        `我确实在那个时间段路过${victim.name}的住处，但我什么也没做。我只是去取一件之前借给${victim.name}的东西。我不敢说真话，因为没人会相信一个"所有证据都指向"的人。`;
    } else if (ch.isAccomplice) {
      ch.testimony =
        `我什么都不知道。那天我和平时一样，${Math.random() > 0.5 ? '在家休息' : '在加班工作'}。我觉得这应该是意外吧。`;
      ch.realStory =
        `我知道发生了什么。但我不能说。如果我说了，我也会完蛋。我只能在旁边看着，假装什么都不知道。这种沉默比杀人更折磨人。`;
    } else {
      ch.testimony =
        `我和${victim.name}关系一般。案发时我在${Math.random() > 0.5 ? '家里' : '公司'}，但确实没有目击证人。我能说的就这些。`;
      ch.realStory =
        `我没有杀人。但我隐瞒了一些事：${ch.relationships[0].hidden}。这和案子没关系，但如果被查出来，我的生活会完蛋。所以我没办法完全坦诚。`;
    }
  }
}

// ─── 主生成函数 ───

export function generateCase(templates?: CaseTemplateId[], difficulty?: number): Case {
  const allIds: CaseTemplateId[] = [
    'locked_room', 'accident_murder', 'scapegoat', 'collective_crime',
    'no_killer', 'poison', 'kidnapping', 'missing_person',
    'frame_up', 'cold_case', 'suicide_staged', 'chain_reaction',
  ];
  const templateIds = templates || allIds;
  const tid = pick(templateIds);
  const template = CASE_TEMPLATES[tid];
  const diff = difficulty || 2;

  // 生成死者
  const victimTpl = pick(CHARACTER_POOL);
  const victimOccupation = pick(victimTpl.possibleOccupations);
  const victim: Victim = {
    name: victimTpl.name,
    age: rand(victimTpl.ageRange[0], victimTpl.ageRange[1]),
    occupation: victimOccupation,
    causeOfDeath: pick(CAUSES),
    foundAt: pick(TIME_PATTERNS),
    background: pick(VICTIM_BACKGROUNDS),
  };

  // chain_reaction 需要第二个死者
  const isChainReaction = template.id === 'chain_reaction';
  let victim2Name = '';
  if (isChainReaction) {
    const v2 = pick(CHARACTER_POOL.filter(c => c.name !== victim.name));
    victim2Name = v2.name;
  }

  // 生成嫌疑人
  const characters = generateCharacters(template, victim.name, victimOccupation);

  // 生成证词
  generateTestimonies(characters, victim, template);

  // 生成线索
  const clues = generateClues(template, characters, victim, diff);

  // 组装案件
  const location = pick(LOCATIONS);
  const killer = characters.find(c => c.isGuilty);
  const framed = characters.find(c => c.isFramed);
  const accomplice = characters.find(c => c.isAccomplice);

  let briefing = template.briefingTemplate
    .replace('{location}', location)
    .replace('{time}', victim.foundAt)
    .replace('{victim_name}', victim.name)
    .replace('{victim_name2}', victim2Name)
    .replace('{suspect_count}', String(template.suspectCount))
    .replace('{framed_name}', framed?.name || '')
    .replace('{him_her}', 'ta');

  let truth = template.truthTemplate
    .replace('{killer_name}', killer?.name || victim.name)
    .replace('{victim_name}', victim.name)
    .replace('{framed_name}', framed?.name || '某人')
    .replace('{accomplice_name}', accomplice?.name || '某人')
    .replace('{motive_detail}', killer?.motiveDetail || '一个只有死者知道的秘密')
    .replace('{method_hint}', tid === 'locked_room' ? '一根细钢丝和多年的开锁经验' : '一个简单的谎言和完美的时机');

  if (template.id === 'no_killer') {
    truth = template.truthTemplate
      .replace('{victim_name}', victim.name);
  }

  if (template.id === 'collective_crime') {
    truth = template.truthTemplate
      .replace('{killer_name}', killer?.name || '')
      .replace('{suspect_count}', String(template.suspectCount))
      .replace('{victim_name}', victim.name);
  }

  return {
    id: `case_${Date.now()}`,
    template: tid,
    title: template.title,
    location,
    time: victim.foundAt,
    victim,
    characters,
    clues,
    truth,
    briefing,
    difficulty: diff,
  };
}

/** 生成一次新案件（随机模板） */
export function newCase(templates?: CaseTemplateId[], difficulty?: number): Case {
  return generateCase(templates, difficulty);
}

/** 用指定模板生成 */
export function newCaseFromTemplate(templateId: CaseTemplateId, difficulty?: number): Case {
  return generateCase([templateId], difficulty);
}