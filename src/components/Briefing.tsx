// ─── 案件简报 ───

import React from 'react';
import { useGameStore } from '../store/gameStore';

export const Briefing: React.FC = () => {
  const currentCase = useGameStore(s => s.currentCase);
  const setPhase = useGameStore(s => s.setPhase);
  const totalCases = useGameStore(s => s.totalCases);
  const solvedCases = useGameStore(s => s.solvedCases);

  if (!currentCase) return null;

  return (
    <div className="briefing-screen">
      <div className="briefing-header">
        <div className="briefing-badge">新案件 #{totalCases + 1}</div>
        <div className="case-stats">
          {totalCases > 0 && (
            <span>已解决：{solvedCases}/{totalCases}</span>
          )}
        </div>
      </div>

      <div className="briefing-file">
        <div className="file-stamp">机密</div>
        <h1 className="case-title">{currentCase.title}</h1>
        
        <div className="case-meta">
          <span>📍 {currentCase.location}</span>
          <span>🕐 {currentCase.time}</span>
          <span>⚡ 难度 Lv.{currentCase.difficulty}</span>
        </div>

        <div className="divider"></div>

        <div className="case-briefing-text">
          <p>{currentCase.briefing}</p>
        </div>

        <div className="divider"></div>

        <div className="victim-info">
          <h3>👤 死者信息</h3>
          <div className="victim-card">
            <div className="victim-name">{currentCase.victim.name}</div>
            <div className="victim-details">
              {currentCase.victim.age}岁 · {currentCase.victim.occupation}
            </div>
            <div className="victim-cause">死因：{currentCase.victim.causeOfDeath}</div>
            <div className="victim-bg">{currentCase.victim.background}</div>
          </div>
        </div>

        <div className="divider"></div>

        <div className="suspect-list">
          <h3>🔍 需调查人员 ({currentCase.characters.length})</h3>
          {currentCase.characters.map(ch => (
            <div key={ch.id} className="suspect-chip">
              <span className="suspect-name">{ch.name}</span>
              <span className="suspect-occ">{ch.occupation}</span>
            </div>
          ))}
        </div>
      </div>

      <button className="start-btn" onClick={() => setPhase('investigation')}>
        开始调查
      </button>
    </div>
  );
};