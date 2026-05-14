// ─── 游戏状态管理 (Zustand) ───

import { create } from 'zustand';
import type {
  Case, Clue, Connection,
  GamePhase, AccusationResult,
} from '../engine/types';
import { newCase, newCaseFromTemplate } from '../engine/generator';
import type { CaseTemplateId } from '../engine/types';
import { saveGame, loadGame, hasSave, deleteSave, saveCaseRecord } from './saveLoad';
import { soundEngine } from '../engine/sound';

interface GameState {
  // 案件数据
  currentCase: Case | null;
  
  // 游戏阶段
  phase: GamePhase;
  
  // 线索相关
  unlockedClueIds: Set<string>;
  connectedClueIds: Connection[];
  focusedClueId: string | null;
  
  // 已发现的角色隐藏关系
  revealedCharacterIds: Set<string>;
  
  // 指认
  accusationResult: AccusationResult | null;
  
  // 统计与难度
  totalCases: number;
  solvedCases: number;
  difficulty: number;         // 1-5
  availableTemplates: CaseTemplateId[];  // 根据难度解锁的模板
  
  // 侦探技能（技能树）
  skills: DetectiveSkills;
  skillPoints: number;
  
  // 行动
  startNewCase: (templateId?: CaseTemplateId) => void;
  setPhase: (phase: GamePhase) => void;
  unlockClue: (clueId: string) => void;
  focusClue: (clueId: string | null) => void;
  addConnection: (conn: Connection) => void;
  removeConnection: (connId: string) => void;
  revealCharacter: (charId: string) => void;
  makeAccusation: (characterId: string) => void;
  continueAfterAccusation: () => void;
  getClueById: (id: string) => Clue | undefined;
  upgradeSkill: (skillId: keyof DetectiveSkills) => void;
  getDifficulty: () => number;
  getAvailableTemplates: () => CaseTemplateId[];
  saveCurrentGame: () => boolean;
  loadSavedGame: () => boolean;
  deleteCurrentSave: () => void;
  hasExistingSave: () => boolean;
  autoSave: () => void;
}

export interface DetectiveSkills {
  observation: number;   // 观察力：更易发现隐藏线索
  interrogation: number; // 审讯：揭示隐藏关系需要的线索数 -1
  logic: number;         // 逻辑推理：连线系统自动提示矛盾
  intuition: number;     // 直觉：随机解锁一个关键线索（概率触发）
  memory: number;        // 记忆力：已解锁线索永久可见
}

export const useGameStore = create<GameState>((set, get) => ({
  currentCase: null,
  phase: 'briefing',
  unlockedClueIds: new Set(),
  connectedClueIds: [],
  focusedClueId: null,
  revealedCharacterIds: new Set(),
  accusationResult: null,
  totalCases: 0,
  solvedCases: 0,
  difficulty: 1,
  availableTemplates: ['locked_room', 'accident_murder', 'scapegoat', 'collective_crime'],
  skills: { observation: 0, interrogation: 0, logic: 0, intuition: 0, memory: 0 },
  skillPoints: 0,

  getDifficulty: () => {
    const { solvedCases } = get();
    if (solvedCases >= 12) return 5;
    if (solvedCases >= 8) return 4;
    if (solvedCases >= 5) return 3;
    if (solvedCases >= 2) return 2;
    return 1;
  },

  getAvailableTemplates: () => {
    const diff = get().getDifficulty();
    const all: CaseTemplateId[] = [
    'locked_room', 'accident_murder', 'scapegoat', 'collective_crime',
    'no_killer', 'poison', 'kidnapping', 'missing_person',
    'frame_up', 'cold_case', 'suicide_staged', 'chain_reaction',
  ];
    if (diff >= 5) return all;
    if (diff >= 4) return all.slice(0, 10);
    if (diff >= 3) return all.slice(0, 8);
    if (diff >= 2) return all.slice(0, 6);
    return all.slice(0, 4);  // 初始：密室、意外、替罪羊、集体沉默
  },

  startNewCase: (templateId) => {
    const diff = get().getDifficulty();
    const templates = get().getAvailableTemplates();
    const tid = templateId && templates.includes(templateId) ? templateId : undefined;
    const c = tid ? newCaseFromTemplate(tid, diff) : newCase(templates, diff);
    
    // 观察力技能：额外解锁线索
    const obsLevel = get().skills.observation;
    const extraUnlocks = obsLevel >= 3 ? 3 : obsLevel >= 2 ? 2 : obsLevel >= 1 ? 1 : 0;
    
    const initiallyUnlocked = new Set(
      c.clues.filter(cl => cl.unlocked).map(cl => cl.id)
    );
    
    // 额外解锁随机锁定的线索
    if (extraUnlocks > 0) {
      const stillLocked = c.clues.filter(
        cl => !initiallyUnlocked.has(cl.id) && (!cl.prerequisite || initiallyUnlocked.has(cl.prerequisite))
      );
      const shuffled = [...stillLocked].sort(() => Math.random() - 0.5);
      for (let i = 0; i < Math.min(extraUnlocks, shuffled.length); i++) {
        initiallyUnlocked.add(shuffled[i].id);
        shuffled[i].unlocked = true;
      }
    }
    
    set({
      currentCase: c,
      phase: 'briefing',
      unlockedClueIds: initiallyUnlocked,
      connectedClueIds: [],
      focusedClueId: null,
      revealedCharacterIds: new Set(),
      accusationResult: null,
      difficulty: diff,
      availableTemplates: templates,
    });
  },

  setPhase: (phase) => {
    set({ phase });
    // 阶段切换时自动存档
    setTimeout(() => get().autoSave(), 0);
  },

  unlockClue: (clueId) => {
    const state = get();
    if (!state.currentCase) return;
    const clue = state.currentCase.clues.find(c => c.id === clueId);
    if (!clue || clue.unlocked) return;
    
    // 检查前置条件
    if (clue.prerequisite && !state.unlockedClueIds.has(clue.prerequisite)) return;
    
    const newSet = new Set(state.unlockedClueIds);
    newSet.add(clueId);
    clue.unlocked = true;
    
    // 声效
    if (clue.isKey) {
      soundEngine.play('key_discovery');
    } else {
      soundEngine.play('clue_found');
    }
    
    // ─── 技能效果：直觉 (Intuition) ───
    // 解锁线索后有概率再随机解锁一条
    const intuitionLvl = state.skills.intuition;
    if (intuitionLvl > 0) {
      const chance = intuitionLvl === 3 ? 0.35 : intuitionLvl === 2 ? 0.20 : 0.10;
      if (Math.random() < chance) {
        const lockedClues = state.currentCase.clues.filter(
          c => !newSet.has(c.id) && (!c.prerequisite || newSet.has(c.prerequisite))
        );
        if (intuitionLvl === 3) {
          // Lv.3 优先关键线索
          const keyLocked = lockedClues.filter(c => c.isKey);
          if (keyLocked.length > 0) {
            const pick = keyLocked[Math.floor(Math.random() * keyLocked.length)];
            newSet.add(pick.id);
            pick.unlocked = true;
            soundEngine.play('key_discovery');
          }
        } else if (lockedClues.length > 0) {
          const pick = lockedClues[Math.floor(Math.random() * lockedClues.length)];
          newSet.add(pick.id);
          pick.unlocked = true;
          soundEngine.play('clue_found');
        }
      }
    }
    
    // ─── 技能效果：逻辑 (Logic) ───
    // 自动检测并标记矛盾/支持线索对
    const logicLvl = state.skills.logic;
    if (logicLvl >= 1) {
      const allUnlocked = state.currentCase.clues.filter(c => newSet.has(c.id));
      for (const a of allUnlocked) {
        for (const b of allUnlocked) {
          if (a.id >= b.id) continue;
          const alreadyConnected = state.connectedClueIds.some(
            conn => (conn.from === a.id && conn.to === b.id) || (conn.from === b.id && conn.to === a.id)
          );
          if (alreadyConnected) continue;
          
          // 检测矛盾
          if (a.contradicts.includes(b.id) || b.contradicts.includes(a.id)) {
            state.connectedClueIds.push({
              id: `conn_auto_${Date.now()}`,
              from: a.id,
              to: b.id,
              label: '矛盾' as const,
              createdByPlayer: false,
            });
            soundEngine.play('contradiction');
          }
          // Lv.2+ 也检测支持关系
          else if (logicLvl >= 2 && (a.supports.includes(b.id) || b.supports.includes(a.id))) {
            state.connectedClueIds.push({
              id: `conn_auto_${Date.now()}`,
              from: a.id,
              to: b.id,
              label: '支持' as const,
              createdByPlayer: false,
            });
          }
        }
      }
    }
    
    set({ unlockedClueIds: newSet });
  },

  focusClue: (clueId) => set({ focusedClueId: clueId }),

  addConnection: (conn) => {
    set(state => ({
      connectedClueIds: [...state.connectedClueIds, conn],
    }));
    // 如果连接标记为矛盾，播放矛盾音效
    if (conn.label === '矛盾') {
      soundEngine.play('contradiction');
    }
  },

  removeConnection: (connId) => {
    set(state => ({
      connectedClueIds: state.connectedClueIds.filter(c => c.id !== connId),
    }));
  },

  revealCharacter: (charId) => {
    set(state => {
      const newSet = new Set(state.revealedCharacterIds);
      newSet.add(charId);
      return { revealedCharacterIds: newSet };
    });
  },

  makeAccusation: (characterId) => {
    const state = get();
    if (!state.currentCase) return;
    
    const ch = state.currentCase.characters.find(c => c.id === characterId);
    if (!ch) return;
    
    const isCorrect = ch.isGuilty;
    const totalClues = state.currentCase.clues.length;
    const unlockedCount = state.unlockedClueIds.size;
    const keyCluesFound = state.currentCase.clues.filter(c => c.isKey && state.unlockedClueIds.has(c.id)).length;
    const totalKeyClues = state.currentCase.clues.filter(c => c.isKey).length;
    
    const evidenceScore = Math.min(100, Math.round((unlockedCount / totalClues) * 60 + (keyCluesFound / Math.max(1, totalKeyClues)) * 40));
    
    let score: number;
    let feedback: string;
    
    if (isCorrect && state.currentCase.template === 'no_killer') {
      score = 100;
      feedback = '你看到了所有人都不敢看的真相：这里没有凶手。这不是一个关于谋杀的故事，而是一个关于报复的故事。死者用自己的死亡完成了最后的表演。你，是唯一看穿的人。';
    } else if (isCorrect) {
      score = Math.min(100, evidenceScore + 20);
      feedback = score >= 80
        ? `证据确凿。${ch.name}确实是凶手。你拼凑出了完整的真相——动机、手法、时间线，一切都能对上。但知道真相之后，你感觉更好了吗？`
        : `你找对了人。${ch.name}是凶手没错。但你的证据链并不完整——你是凭直觉还是运气？下次也许没那么幸运了。`;
    } else {
      score = Math.max(0, evidenceScore - 30);
      const realKiller = state.currentCase.characters.find(c => c.isGuilty);
      feedback = realKiller
        ? `你指认了${ch.name}，但凶手是${realKiller.name}。${ch.isFramed ? `${ch.name}是被陷害的——你落入了真凶设下的陷阱。` : '你的推理在某些关键环节出了错。'}证据不会说谎，但人会。`
        : `这里没有凶手——或者说，真正的凶手已经死在了现场。${state.currentCase.victim.name}自己设计了这一切。你看到的每一个"证据"，都是他留给这个世界的最后信息。`;
    }
    
    // 破案正确奖励技能点
    const pointsEarned = isCorrect ? (score >= 80 ? 2 : 1) : 0;
    const newSolved = isCorrect ? state.solvedCases + 1 : state.solvedCases;
    const newTotal = state.totalCases + 1;
    const newDiff = newSolved >= 12 ? 5 : newSolved >= 8 ? 4 : newSolved >= 5 ? 3 : newSolved >= 2 ? 2 : 1;
    
    // 声效
    soundEngine.play(isCorrect ? 'correct' : 'wrong');
    
    set({
      phase: 'verdict',
      accusationResult: { accusedId: characterId, isCorrect, score, feedback },
      totalCases: newTotal,
      solvedCases: newSolved,
      difficulty: newDiff,
      skillPoints: state.skillPoints + pointsEarned,
    });

    // 存档案件记录
    saveCaseRecord({
      id: state.currentCase!.id,
      template: state.currentCase!.template,
      templateTitle: state.currentCase!.title,
      timestamp: Date.now(),
      solved: isCorrect,
      score,
      totalClues: state.currentCase!.clues.length,
      unlockedClues: unlockedCount,
      keyCluesFound,
      totalKeyClues,
      difficulty: state.difficulty,
      correctAccusation: isCorrect ? ch.name : (state.currentCase!.characters.find(c => c.isGuilty)?.name || null),
    });
  },

  upgradeSkill: (skillId) => {
    const state = get();
    if (state.skillPoints <= 0) return;
    const current = state.skills[skillId];
    if (current >= 3) return; // 每个技能最多3级
    set({
      skills: { ...state.skills, [skillId]: current + 1 },
      skillPoints: state.skillPoints - 1,
    });
  },

  continueAfterAccusation: () => {
    set({
      phase: 'briefing',
      accusationResult: null,
    });
  },

  getClueById: (id) => {
    return get().currentCase?.clues.find(c => c.id === id);
  },

  saveCurrentGame: () => {
    const state = get();
    return saveGame({
      currentCase: state.currentCase,
      phase: state.phase,
      unlockedClueIds: state.unlockedClueIds,
      connectedClueIds: state.connectedClueIds,
      revealedCharacterIds: state.revealedCharacterIds,
      totalCases: state.totalCases,
      solvedCases: state.solvedCases,
      difficulty: state.difficulty,
      skills: state.skills,
      skillPoints: state.skillPoints,
    });
  },

  loadSavedGame: () => {
    const data = loadGame();
    if (!data) return false;
    set({
      currentCase: data.caseData,
      phase: data.phase as GamePhase,
      unlockedClueIds: new Set(data.unlockedClueIds),
      connectedClueIds: data.connectedClueIds,
      revealedCharacterIds: new Set(data.revealedCharacterIds),
      totalCases: data.totalCases,
      solvedCases: data.solvedCases,
      difficulty: data.difficulty,
      skills: data.skills,
      skillPoints: data.skillPoints,
    });
    return true;
  },

  deleteCurrentSave: () => deleteSave(),

  hasExistingSave: () => hasSave(),

  autoSave: () => {
    const state = get();
    if (state.currentCase && state.phase !== 'verdict') {
      saveGame({
        currentCase: state.currentCase,
        phase: state.phase,
        unlockedClueIds: state.unlockedClueIds,
        connectedClueIds: state.connectedClueIds,
        revealedCharacterIds: state.revealedCharacterIds,
        totalCases: state.totalCases,
        solvedCases: state.solvedCases,
        difficulty: state.difficulty,
        skills: state.skills,
        skillPoints: state.skillPoints,
      });
    }
  },
}));