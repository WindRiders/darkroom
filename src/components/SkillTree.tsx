// ─── 侦探技能树 ──

import React from 'react';
import { useGameStore, type DetectiveSkills } from '../store/gameStore';

const SKILL_INFO: Record<keyof DetectiveSkills, { name: string; icon: string; desc: string; effects: string[] }> = {
  observation: {
    name: '观察力',
    icon: '👁️',
    desc: '提升线索发现能力',
    effects: ['Lv.1: 初始解锁线索 +1', 'Lv.2: 隐藏线索更易发现', 'Lv.3: 所有线索类型可见'],
  },
  interrogation: {
    name: '审讯技巧',
    icon: '💬',
    desc: '更高效地获取嫌疑人信息',
    effects: ['Lv.1: 隐藏关系需求线索 -1', 'Lv.2: 证词矛盾自动高亮', 'Lv.3: 可以直接对质嫌疑人'],
  },
  logic: {
    name: '逻辑推理',
    icon: '🧩',
    desc: '自动发现线索矛盾',
    effects: ['Lv.1: 持有矛盾线索时提示', 'Lv.2: 连线自动建议', 'Lv.3: 指认时额外评分 +15'],
  },
  intuition: {
    name: '直觉',
    icon: '🔮',
    desc: '概率性触发额外发现',
    effects: ['Lv.1: 10%概率自动解锁一条线索', 'Lv.2: 20%概率', 'Lv.3: 35%概率 + 关键线索优先'],
  },
  memory: {
    name: '记忆力',
    icon: '🧠',
    desc: '永久保留已解锁线索',
    effects: ['Lv.1: 线索解锁进度保留', 'Lv.2: 跨案件记忆嫌疑人关系', 'Lv.3: 通关后解锁全案件回顾'],
  },
};

export const SkillTree: React.FC = () => {
  const skills = useGameStore(s => s.skills);
  const skillPoints = useGameStore(s => s.skillPoints);
  const upgradeSkill = useGameStore(s => s.upgradeSkill);

  return (
    <div className="skill-tree">
      <div className="skill-header">
        <h3>🌟 侦探技能</h3>
        <span className="skill-points">
          可用技能点：<strong>{skillPoints}</strong>
        </span>
      </div>

      <div className="skill-list">
        {(Object.keys(SKILL_INFO) as (keyof DetectiveSkills)[]).map(key => {
          const info = SKILL_INFO[key];
          const level = skills[key];
          const maxed = level >= 3;

          return (
            <div key={key} className={`skill-item ${maxed ? 'maxed' : ''}`}>
              <div className="skill-icon">{info.icon}</div>
              <div className="skill-info">
                <div className="skill-name">
                  {info.name}
                  <span className="skill-level">
                    {'●'.repeat(level)}{'○'.repeat(3 - level)}
                  </span>
                </div>
                <div className="skill-desc">{info.desc}</div>
                <div className="skill-effects">
                  {info.effects.map((e, i) => (
                    <div key={i} className={i < level ? 'active' : 'locked'}>
                      {i < level ? '✅' : '🔒'} {e}
                    </div>
                  ))}
                </div>
              </div>
              {!maxed && skillPoints > 0 && (
                <button
                  className="upgrade-btn"
                  onClick={() => upgradeSkill(key)}
                >
                  升级 ➤
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};