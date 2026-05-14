// ─── 存档/读档系统 ───

import type { Case, Connection } from '../engine/types';
import type { DetectiveSkills } from './gameStore';

export interface SaveData {
  version: number;
  timestamp: number;
  caseData: Case | null;
  phase: string;
  unlockedClueIds: string[];
  connectedClueIds: Connection[];
  revealedCharacterIds: string[];
  totalCases: number;
  solvedCases: number;
  difficulty: number;
  skills: DetectiveSkills;
  skillPoints: number;
}

const SAVE_KEY = 'darkroom_save';
const SAVE_VERSION = 1;

export function saveGame(state: {
  currentCase: Case | null;
  phase: string;
  unlockedClueIds: Set<string>;
  connectedClueIds: Connection[];
  revealedCharacterIds: Set<string>;
  totalCases: number;
  solvedCases: number;
  difficulty: number;
  skills: DetectiveSkills;
  skillPoints: number;
}): boolean {
  try {
    const data: SaveData = {
      version: SAVE_VERSION,
      timestamp: Date.now(),
      caseData: state.currentCase,
      phase: state.phase,
      unlockedClueIds: Array.from(state.unlockedClueIds),
      connectedClueIds: state.connectedClueIds,
      revealedCharacterIds: Array.from(state.revealedCharacterIds),
      totalCases: state.totalCases,
      solvedCases: state.solvedCases,
      difficulty: state.difficulty,
      skills: state.skills,
      skillPoints: state.skillPoints,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error('保存失败:', e);
    return false;
  }
}

export function loadGame(): SaveData | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as SaveData;
    if (data.version !== SAVE_VERSION) return null;
    return data;
  } catch {
    return null;
  }
}

export function hasSave(): boolean {
  return localStorage.getItem(SAVE_KEY) !== null;
}

export function deleteSave(): void {
  localStorage.removeItem(SAVE_KEY);
}

export function getSaveInfo(): { timestamp: number; caseTitle: string; phase: string } | null {
  const data = loadGame();
  if (!data) return null;
  return {
    timestamp: data.timestamp,
    caseTitle: data.caseData?.title || '未知案件',
    phase: data.phase,
  };
}

// ─── 案件历史档案 ───

export interface CaseRecord {
  id: string;
  template: string;
  templateTitle: string;
  timestamp: number;
  solved: boolean;
  score: number;
  totalClues: number;
  unlockedClues: number;
  keyCluesFound: number;
  totalKeyClues: number;
  difficulty: number;
  correctAccusation: string | null;
}

const HISTORY_KEY = 'darkroom_case_history';
const MAX_HISTORY = 50;

export function saveCaseRecord(record: CaseRecord): void {
  try {
    const existing = loadCaseHistory();
    existing.unshift(record);
    if (existing.length > MAX_HISTORY) existing.length = MAX_HISTORY;
    localStorage.setItem(HISTORY_KEY, JSON.stringify(existing));
  } catch { /* ignore */ }
}

export function loadCaseHistory(): CaseRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as CaseRecord[];
  } catch {
    return [];
  }
}

export function clearCaseHistory(): void {
  localStorage.removeItem(HISTORY_KEY);
}