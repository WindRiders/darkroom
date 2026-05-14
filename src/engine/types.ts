// ─── 案件生成引擎：类型定义 ───

/** 案件模板类型 */
export type CaseTemplateId =
  | 'locked_room'      // 密室 — 都有不在场证明，一个是伪造的
  | 'accident_murder'  // 意外还是谋杀 — 先以为意外，越挖越深
  | 'scapegoat'        // 替罪羊 — 所有证据指向A，但A被陷害
  | 'collective_crime' // 集体共谋 — 每人只做了一环
  | 'no_killer'        // 没有凶手 — 死者自己设计了一切
  | 'poison'           // 毒杀 — 谁能接触到食物/药品？
  | 'kidnapping'       // 绑架 — 赎金已付，人质却死了
  | 'missing_person'   // 失踪 — 活不见人死不见尸，直到…
  | 'frame_up'         // 局中局 — 被陷害者确实有罪，但陷害他的人另有所图
  | 'cold_case'        // 陈年旧案 — 悬案重启，记忆消退，只有物证不撒谎
  | 'suicide_staged'   // 伪装自杀 — 现场像自杀，但法医发现了不属于自杀的痕迹
  | 'chain_reaction';  // 连环死亡 — 两具尸体，第二个死者知道第一个的秘密

/** 身份标签 */
export type OccupationTag =
  | '医生' | '教师' | '律师' | '警察' | '记者'
  | '程序员' | '外卖员' | '保安' | '会计' | '护士'
  | '退休工人' | '大学生' | '小商贩' | '物业经理'
  | '流浪汉' | '富商' | '前科犯' | '公务员'
  | '保险销售' | '药剂师' | '清洁工';

/** 与死者的关系类型 */
export interface Relationship {
  surface: string;   // 表面关系，如"邻居""同事"
  hidden: string;    // 隐藏关系，如"十年前撞死过死者的妻子"
  revealed: boolean; // 是否已被玩家发现
}

/** 动机类别 */
export type MotiveType =
  | '金钱' | '仇恨' | '恐惧' | '保护他人'
  | '爱情' | '灭口' | '意外升级' | '嫉妒';

/** 角色定义 */
export interface Character {
  id: string;
  name: string;
  age: number;
  occupation: OccupationTag;
  relationships: Relationship[];  // 与其他角色的关系（含死者）
  motive: MotiveType;
  motiveDetail: string;           // 动机具体描述
  personality: {
    calmness: number;     // 0-1 冷静度
    intelligence: number; // 0-1 智力
    honesty: number;      // 0-1 诚实度
  };
  testimonyGaps: number;  // 0-1 证词漏洞率
  isGuilty: boolean;
  isAccomplice: boolean;  // 从犯
  isFramed: boolean;      // 被陷害
  testimony: string;      // 初始证词（谎言或真话）
  realStory: string;      // 真实情况
}

/** 线索类型 */
export type ClueType =
  | '物证' | '证词' | '照片' | '文件' | '监控'
  | '法医报告' | '财务记录' | '通讯记录';

/** 单条线索 */
export interface Clue {
  id: string;
  type: ClueType;
  title: string;
  description: string;
  source: string;          // 来源角色ID或"现场"
  reveals: string[];       // 揭示的角色关系/信息
  contradicts: string[];   // 与其他线索的矛盾ID
  supports: string[];      // 支持的其他线索ID
  isKey: boolean;          // 是否为关键线索
  isMisleading: boolean;   // 是否为误导线索
  unlocked: boolean;       // 玩家是否已解锁
  prerequisite?: string;   // 前置线索ID
  tags: string[];          // 标签如["可疑", "矛盾", "关键"]
}

/** 完整案件 */
export interface Case {
  id: string;
  template: CaseTemplateId;
  title: string;
  location: string;         // 案发地点
  time: string;             // 案发时间
  victim: Victim;
  characters: Character[];
  clues: Clue[];
  truth: string;            // 真相揭示文本
  briefing: string;         // 案件简报
  difficulty: number;       // 1-5
}

/** 死者 */
export interface Victim {
  name: string;
  age: number;
  occupation: OccupationTag;
  causeOfDeath: string;
  foundAt: string;
  background: string;
}

/** 游戏阶段 */
export type GamePhase =
  | 'briefing'        // 案件简报
  | 'investigation'   // 调查阶段
  | 'reasoning'       // 推理/对质
  | 'accusation'      // 指认
  | 'verdict';        // 结果

/** 指认结果 */
export interface AccusationResult {
  accusedId: string;
  isCorrect: boolean;
  score: number;       // 评分
  feedback: string;    // 评语
}

/** 证据板上的连接 */
export interface Connection {
  id: string;
  from: string;  // 线索ID
  to: string;    // 线索ID
  label: '矛盾' | '支持' | '因果' | '关联';
  createdByPlayer: boolean;
}