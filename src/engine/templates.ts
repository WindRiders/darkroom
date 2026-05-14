// ─── 案件模板 ───
// 每个模板定义案件骨架：嫌疑人角色、线索链结构、反转点

import type { CaseTemplateId, ClueType, MotiveType } from './types';

export interface CaseTemplateConfig {
  id: CaseTemplateId;
  title: string;
  description: string;
  /** 需要抽取的嫌疑人数（不含死者） */
  suspectCount: number;
  /** 凶手是否在嫌疑人中（no_killer 模板为 false） */
  killerAmongSuspects: boolean;
  /** 是否有从犯 */
  hasAccomplice: boolean;
  /** 是否有被陷害者 */
  hasFramedVictim: boolean;
  /** 动机类型偏好（按权重排序） */
  motiveWeights: Partial<Record<MotiveType, number>>;
  /** 核心线索类型 */
  clueTypes: ClueType[];
  /** 线索链结构描述 */
  clueChainDescription: string;
  /** 反转点描述 */
  twistDescription: string;
  /** 简报模板 */
  briefingTemplate: string;
  /** 真相模板 */
  truthTemplate: string;
}

export const CASE_TEMPLATES: Record<CaseTemplateId, CaseTemplateConfig> = {
  locked_room: {
    id: 'locked_room',
    title: '密室',
    description: '死者在一间上锁的房间里被发现，所有嫌疑人都有不在场证明——但其中一个是伪造的。',
    suspectCount: 4,
    killerAmongSuspects: true,
    hasAccomplice: false,
    hasFramedVictim: true,
    motiveWeights: { '金钱': 3, '仇恨': 2, '灭口': 2, '意外升级': 1, '恐惧': 1 },
    clueTypes: ['物证', '证词', '法医报告', '监控', '文件'],
    clueChainDescription: '物理证据（门锁状态）→ 不在场证明审查 → 发现时间线矛盾 → 关键物证推翻最可信的不在场证明 → 真凶暴露',
    twistDescription: '最不可能的那个人，恰恰是唯一有时间作案的人。他的不在场证明是精心设计的，但他不知道死者在死前留下了一个证据。',
    briefingTemplate: '【{location}】{time}，{victim_name}被发现死于自家卧室内。房门反锁，窗户紧闭，初步判断为密室杀人。现场无明显打斗痕迹，但法医发现死亡时间与现场状态存在矛盾。{suspect_count}名相关人员需接受调查。',
    truthTemplate: '{killer_name}的不在场证明是伪造的。他利用{method_hint}制造了密室假象。真正的原因：{motive_detail}。而那个被所有人当作凶手的{framed_name}，只不过恰好出现在错误的时间和地点。',
  },

  accident_murder: {
    id: 'accident_murder',
    title: '意外还是谋杀',
    description: '一开始所有人都以为这是一场意外。但当你深入调查，发现每个人都在这件事里扮演了角色——只是他们都不承认。',
    suspectCount: 4,
    killerAmongSuspects: true,
    hasAccomplice: true,
    hasFramedVictim: false,
    motiveWeights: { '意外升级': 4, '保护他人': 2, '嫉妒': 2, '爱情': 2, '金钱': 1 },
    clueTypes: ['物证', '证词', '照片', '法医报告', '监控'],
    clueChainDescription: '现场看似意外 → 死者背景调查 → 发现多人动机 → 证词交叉矛盾 → 发现有人修改了现场 → 从犯供出主谋',
    twistDescription: '不是一个人的计划，是两个人的沉默达成了同一个结果。他们甚至没有商量过——只是同时选择了袖手旁观。',
    briefingTemplate: '【{location}】{time}，{victim_name}从楼梯跌落身亡。现场没有任何他杀迹象，所有人第一反应都是"一场不幸的意外"。但匿名举报称，这不是意外。{suspect_count}名当时在场的人员需要接受调查。',
    truthTemplate: '这不是意外。{killer_name}和{accomplice_name}在不同时刻、出于不同的原因，分别做了同一件事：什么也没做。{victim_name}本来可以活下来，只要他们中的任何一个人伸出手。但他们都没有。',
  },

  scapegoat: {
    id: 'scapegoat',
    title: '替罪羊',
    description: '所有证据指向同一个人。太完美了，完美得不真实。但这个人坚称自己是被陷害的——你会相信他吗？',
    suspectCount: 4,
    killerAmongSuspects: true,
    hasAccomplice: false,
    hasFramedVictim: true,
    motiveWeights: { '仇恨': 3, '金钱': 2, '灭口': 2, '嫉妒': 1, '恐惧': 1 },
    clueTypes: ['物证', '证词', '文件', '通讯记录', '财务记录'],
    clueChainDescription: '所有物证指向A → A坚称被陷害 → 深入调查发现物证都是伪造的 → 谁有能力伪造？→ 反向追踪暴露真凶',
    twistDescription: '栽赃的人不是真凶。真凶在幕后，利用栽赃者完成了最关键的一步。栽赃者甚至不知道自己在为谁办事。',
    briefingTemplate: '【{location}】{time}，{victim_name}的尸体被发现。现场留下的证据几乎完美地指向了{framed_name}——指纹、DNA、动机，一应俱全。但{framed_name}坚称自己是无辜的。{suspect_count}名嫌疑人中，有人在说谎。',
    truthTemplate: '{framed_name}确实是被陷害的。但陷害他的人不是{killer_name}——{killer_name}只是利用了陷害者，让一切看起来天衣无缝。真正的杀人动机是{motive_detail}。而那条最关键的证据，从一开始就被所有人忽略了。',
  },

  collective_crime: {
    id: 'collective_crime',
    title: '集体沉默',
    description: '每个人的证词都完美地互相印证。但这本身就不正常——真实的人记忆不会完全一致。他们在隐瞒什么？',
    suspectCount: 5,
    killerAmongSuspects: true,
    hasAccomplice: true,
    hasFramedVictim: false,
    motiveWeights: { '保护他人': 4, '恐惧': 3, '金钱': 2, '灭口': 2, '仇恨': 1 },
    clueTypes: ['证词', '通讯记录', '物证', '文件', '财务记录'],
    clueChainDescription: '所有人证词一致 → 发现过于一致的细节 → 找出一处小破绽 → 逐个击破 → 发现多人共谋 → 谁是主导者？',
    twistDescription: '他们不是在保护凶手，而是在保护自己。每个人都做了一小部分，每个人都不知道全貌。只有把所有人的行动拼起来，才能看到完整的罪行。',
    briefingTemplate: '【{location}】{time}，{victim_name}失踪三天后，尸体在城郊被发现。调查显示，{suspect_count}名相关人员都声称案发当晚独自在家，但他们的不在场证明互相印证——这本身就令人不安。',
    truthTemplate: '这不是一个人犯下的罪。{suspect_count}个人，每个人只做了一件小事：有人提供了药物，有人安排了时间，有人处理了现场，有人制造了不在场证明。{killer_name}是最后动手的那个人，但他认为这是大家共同的决定。他们之间的沉默，比罪行本身更沉重。',
  },

  no_killer: {
    id: 'no_killer',
    title: '空椅子',
    description: '死者自己设计了这一切。这不是自杀——这是一场精心策划的表演，为了让某些人付出代价。',
    suspectCount: 4,
    killerAmongSuspects: false,
    hasAccomplice: false,
    hasFramedVictim: true,
    motiveWeights: { '仇恨': 4, '爱情': 2, '保护他人': 1, '嫉妒': 1, '恐惧': 1 },
    clueTypes: ['文件', '通讯记录', '物证', '法医报告', '照片'],
    clueChainDescription: '看似谋杀 → 调查发现死者有绝症/巨大痛苦 → 发现死者曾做大量准备工作 → 线索都指向同一个结论：死者自己策划 → 但为什么选择这样的方式？',
    twistDescription: '死者最大的报复不是死，而是让活着的人永远活在阴影里。每个人都将背负这份愧疚，即使他们什么都没做。',
    briefingTemplate: '【{location}】{time}，{victim_name}被发现死在自己的书房里。现场有打斗痕迹，初步判定为他杀。{suspect_count}名与死者关系密切的人成为嫌疑人。但法医发现了一些令人不安的细节——死者的伤口角度很奇怪，像是……自己造成的。',
    truthTemplate: '{victim_name}没有被人杀害。他策划了自己的死亡，用最后的力量让每个人看起来都像凶手。他患了绝症，只剩三个月。但比起安静地离开，他选择了一个更响亮的方式——让所有抛弃过他的人，永远无法自证清白。他成功了。',
  },

  poison: {
    id: 'poison',
    title: '毒杀',
    description: '死者死于中毒。毒物来源不明——食物、药物、饮用水，每个人都有机会下手。问题是：谁有动机让死者"安静地"死去？',
    suspectCount: 4,
    killerAmongSuspects: true,
    hasAccomplice: false,
    hasFramedVictim: true,
    motiveWeights: { '金钱': 3, '嫉妒': 3, '仇恨': 2, '灭口': 2, '爱情': 1 },
    clueTypes: ['物证', '法医报告', '财务记录', '通讯记录', '证词'],
    clueChainDescription: '毒物鉴定 → 锁定来源（食物/药品/饮水）→ 谁有机会下毒？→ 排除无接触者 → 发现伪造的过敏记录 → 表面动机与实际动机的矛盾',
    twistDescription: '毒药是在三天前下的——但死者直到今天才发作。这段时间里，最不可能的那个人露出了马脚。',
    briefingTemplate: '【{location}】{time}，{victim_name}被发现死于家中。初步尸检显示中毒迹象，毒物种类待鉴定。死者的饮食记录显示过去72小时内一切正常。{suspect_count}名最近接触过死者的人员需接受调查。',
    truthTemplate: '毒药不是一次性投放的。{killer_name}在过去一周里，每天在{victim_name}的日常饮品中加入微量的毒物。每次剂量都不致死，但累积到最后一天，剂量刚好致命。{framed_name}被当作嫌疑人是因为他的过敏史——但那是伪造的医疗记录。',
  },

  kidnapping: {
    id: 'kidnapping',
    title: '绑架',
    description: '赎金已付，但人质还是死了。绑匪遵守了所有规则，家属也按时交付了赎金。那么——到底哪里出了问题？',
    suspectCount: 5,
    killerAmongSuspects: true,
    hasAccomplice: true,
    hasFramedVictim: false,
    motiveWeights: { '金钱': 4, '灭口': 3, '恐惧': 2, '仇恨': 1 },
    clueTypes: ['通讯记录', '物证', '财务记录', '监控', '文件'],
    clueChainDescription: '绑架过程还原 → 赎金流向追踪 → 发现绑匪内部矛盾 → 有人泄露了信息 → 人质认识绑匪 → 这不是随机的绑架',
    twistDescription: '人质不是被撕票的——他在被囚禁时发现了绑匪的真实身份。这个人他认识，而且一旦被认出来，绑匪就完了。',
    briefingTemplate: '【{location}】{time}，{victim_name}被绑架已经超过72小时。家属按照绑匪要求支付了赎金，但{victim_name}仍未被释放。第二天，{victim_name}的尸体在城郊被发现。{suspect_count}名与绑架案相关的人员需接受调查。',
    truthTemplate: '这起绑架从一开始就不是为了赎金。{killer_name}真正想做的，是让{victim_name}永远消失。赎金只是一个伪装——一个让所有人以为这是"普通绑架"的幌子。但他没预料到的是，{victim_name}认出了他。{accomplice_name}负责收取赎金，但并不知道{killer_name}的真实意图。当{killer_name}决定杀人灭口时，{accomplice_name}已经无法脱身。',
  },

  missing_person: {
    id: 'missing_person',
    title: '失踪',
    description: '一个人消失了。没有尸体，没有告别，没有任何迹象。活不见人，死不见尸。但每个人心里都有答案——只是答案各不相同。',
    suspectCount: 4,
    killerAmongSuspects: true,
    hasAccomplice: false,
    hasFramedVictim: true,
    motiveWeights: { '仇恨': 3, '金钱': 2, '灭口': 2, '恐惧': 2, '保护他人': 1 },
    clueTypes: ['物证', '通讯记录', '文件', '照片', '财务记录'],
    clueChainDescription: '失踪者最后出现的地点 → 人际关系网展开 → 发现多处矛盾 → 有人藏匿了关键信息 → 指向一个不可能的地点 → 如果人死了，尸体在哪？如果没死，人在哪？',
    twistDescription: '失踪的人不是被害者——而是另有其人。真正的受害者早就死了，被替换了身份。失踪的那个，只是需要永远离开。',
    briefingTemplate: '【{location}】{time}，{victim_name}最后一次被人看到是在下班回家的路上。之后三天没有任何消息。家人报案后，调查发现{victim_name}的生活远比表面复杂。{suspect_count}名与{victim_name}关系密切的人员需接受调查。',
    truthTemplate: '{victim_name}没有失踪。他和{killer_name}一起策划了这起"失踪"，目的是让所有人都以为{victim_name}已经死了。但{killer_name}在最后关头背叛了他——或者说，这从一开始就是{killer_name}的陷阱。{victim_name}的尸体被藏在{framed_name}的家族墓地里。{framed_name}什么都不知道，但他无法解释为什么尸体会出现在那里。',
  },

  // ─── 新增模板 ───

  frame_up: {
    id: 'frame_up',
    title: '局中局',
    description: '被陷害的人确实有罪——但不是杀人罪。真凶利用了他的把柄，让他成了完美的替罪羊。你需要分清两个罪行，找到真正该被审判的人。',
    suspectCount: 4,
    killerAmongSuspects: true,
    hasAccomplice: false,
    hasFramedVictim: true,
    motiveWeights: { '灭口': 3, '金钱': 2, '恐惧': 2, '仇恨': 2, '嫉妒': 1 },
    clueTypes: ['物证', '文件', '财务记录', '通讯记录', '证词'],
    clueChainDescription: '表面证据指向A → A承认自己有其他罪行 → 但坚持没杀人 → 调查A的其他罪行 → 发现A被某人胁迫 → 胁迫者才是真凶 → 两个案件交织',
    twistDescription: '真凶精心挑选了替罪羊——不是一个无辜的人，而是一个本来就活在阴影里的人。即使替罪羊说出真相，也没人会信。你，会是第一个吗？',
    briefingTemplate: '【{location}】{time}，{victim_name}死在了自己最信任的人面前。现场留下的证据毫无破绽地指向了{framed_name}——但{framed_name}说了一句话让你无法忽视："我做过很多错事，但这件不在其中。"{suspect_count}名嫌疑人中，有人在玩更深的游戏。',
    truthTemplate: '{framed_name}确实犯了罪——他被{killer_name}抓住了把柄，被逼着做了不该做的事。但这个"罪"不包括杀人。{killer_name}利用了{framed_name}的恐惧，让他出现在凶杀现场，留下指纹，制造动机。真正动手的人是{killer_name}——{motive_detail}。这是一个嵌套的陷阱：替罪羊以为自己能承受后果，但他不知道后果是死刑。',
  },

  cold_case: {
    id: 'cold_case',
    title: '陈年旧案',
    description: '二十年前的命案，新的证据突然出现。证人记不清了，物证蒙了灰，但有一件事没变——活着的每一个人，都还背负着那个秘密。',
    suspectCount: 5,
    killerAmongSuspects: true,
    hasAccomplice: false,
    hasFramedVictim: true,
    motiveWeights: { '仇恨': 3, '灭口': 3, '恐惧': 2, '金钱': 1, '爱情': 1 },
    clueTypes: ['物证', '文件', '照片', '法医报告', '证词'],
    clueChainDescription: '重启旧案 → 找到当年的物证 → 物证被污染/遗失 → 重新走访当事人 → 发现有人刻意隐瞒 → 当年的证词有多处矛盾 → 新技术推翻旧结论',
    twistDescription: '二十年前警方抓错了人。真凶一直逍遥法外——不仅如此，他还参与了对嫌疑人的"审判"。他坐在旁听席上，听着一个无辜的人被判刑。没有一丝愧疚。',
    briefingTemplate: '【二十年前，{location}】一个寒冷的冬夜，{victim_name}被发现死亡。当时警方锁定了嫌疑人，但因证据不足无法定罪。案子就这样被搁置。直到今天——一件新的物证出现在案发现场附近。{suspect_count}名当年的涉案人员，如今已是老人。但时间不会洗清一切。',
    truthTemplate: '{killer_name}在二十年前的那个夜晚失控了。{victim_name}的死是一瞬间的冲动，但{killer_name}用二十年的时间把冲动掩埋成了秘密。{framed_name}做了替罪羊——他至今不知道，当年唯一能证明他清白的证人，就是{killer_name}本人。而今天重新浮出水面的物证上，留着{killer_name}从未被人提取过的DNA。',
  },

  suicide_staged: {
    id: 'suicide_staged',
    title: '伪装自杀',
    description: '现场一切指向自杀：遗书、死因、无人闯入的痕迹。但为什么死者的遗书写了三份——每一份的笔迹都不一样？',
    suspectCount: 4,
    killerAmongSuspects: true,
    hasAccomplice: false,
    hasFramedVictim: true,
    motiveWeights: { '金钱': 3, '仇恨': 2, '灭口': 2, '嫉妒': 1, '意外升级': 1 },
    clueTypes: ['法医报告', '物证', '文件', '通讯记录', '财务记录'],
    clueChainDescription: '遗书分析 → 笔迹不匹配 → 每人都有书写能力 → 法医发现"自杀"方式不自然 → 死者有利手不对 → 谁有时间布置现场？→ 发现被篡改的日程表',
    twistDescription: '遗书是伪造的。但最诡异的是——遗书里的大部分内容是真实的。死者确实想死。只是有人替他决定了时间。',
    briefingTemplate: '【{location}】{time}，{victim_name}被发现死在家中。床头柜上放着遗书，门窗完好，无可疑闯入痕迹。警方初步判定为自杀。但{victim_name}的家人坚决不信——"{victim_name}前一天还在为女儿的婚礼订酒店。"{suspect_count}名最近与{victim_name}有接触的人员需接受调查。',
    truthTemplate: '{victim_name}确实患有抑郁症，确实写过想要离开的念头。但{killer_name}让这一切提前了。{killer_name}知道{victim_name}的脆弱，用精心设计的"偶然"事件，让{victim_name}在最脆弱的那一刻选择了"自杀"。{framed_name}最先发现了遗书并报了警，但他不知道那封遗书正是凶手放在那里的。这不是谋杀——这是一场精密的情感操控，最后的推手是{killer_name}的{motive_detail}。',
  },

  chain_reaction: {
    id: 'chain_reaction',
    title: '连环死亡',
    description: '两具尸体，相隔不到24小时。第二具尸体生前说过一句话："我就知道会是他。"但他指的是谁——第一个死者还是凶手？',
    suspectCount: 5,
    killerAmongSuspects: true,
    hasAccomplice: true,
    hasFramedVictim: false,
    motiveWeights: { '灭口': 4, '恐惧': 3, '金钱': 2, '仇恨': 1 },
    clueTypes: ['物证', '通讯记录', '法医报告', '监控', '证词'],
    clueChainDescription: '两起命案的联系 → 第二死者调查第一死者的痕迹 → 发现关键线索被取走 → 第二死者的临终信息解码 → 指向一个不可能的人 → 此人与两个死者都有秘密关联',
    twistDescription: '第二具尸体不是偶然——第一个死者留下了证据，第二个人找到了它。他以为自己可以勒索凶手。他错了。',
    briefingTemplate: '【{location}】48小时内连续发现两具尸体。第一具是{victim_name}，死于{time}。第二具在24小时后被发现，死者是{victim_name2}。两人似乎是旧识，但死因完全不同。{victim_name2}的手机里有一条未发出的信息——"我知道是他。"{suspect_count}名与两名死者都有交集的人员需接受调查。',
    truthTemplate: '{victim_name}的死是一起冲动杀人。{killer_name}并非预谋——但{victim_name2}看见了。他没有报警，而是选择了勒索。{accomplice_name}为{killer_name}提供了不在场证明，而{killer_name}一个人处理了第二具尸体。{victim_name2}以为自己能控制局面——但{killer_name}在杀掉第一个人之后，对第二个人已经没有任何顾忌。',
  },
};