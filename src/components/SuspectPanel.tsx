// ─── 嫌疑人面板（调查阶段侧栏） ──

import React from 'react';
import { useGameStore } from '../store/gameStore';

export const SuspectPanel: React.FC = () => {
  const currentCase = useGameStore(s => s.currentCase);
  const revealedIds = useGameStore(s => s.revealedCharacterIds);
  const revealCharacter = useGameStore(s => s.revealCharacter);
  const unlockedIds = useGameStore(s => s.unlockedClueIds);
  const skills = useGameStore(s => s.skills);

  if (!currentCase) return null;

  // 审讯技能降低揭示需要的线索数
  const clueThreshold = Math.max(1, 2 - skills.interrogation);

  return (
    <div className="suspect-panel">
      <h3>👥 嫌疑人</h3>
      {currentCase.characters.map(ch => {
        const isRevealed = revealedIds.has(ch.id);
        const cluesAbout = currentCase.clues.filter(
          c => c.source === ch.id && unlockedIds.has(c.id)
        );
        
        return (
          <div key={ch.id} className={`suspect-item ${isRevealed ? 'revealed' : ''}`}>
            <div className="suspect-header">
              <span className="suspect-name">{ch.name}</span>
              <span className="suspect-age-occ">{ch.age}岁 · {ch.occupation}</span>
              {!isRevealed && cluesAbout.length >= clueThreshold && (
                <button
                  className="reveal-btn"
                  onClick={() => revealCharacter(ch.id)}
                >
                  深入调查
                </button>
              )}
            </div>
            
            <div className="suspect-relation">
              <span className="rel-label">表面关系：</span>
              {ch.relationships[0].surface}
            </div>

            {isRevealed && (
              <div className="suspect-hidden">
                <span className="rel-label hidden-label">隐藏关系：</span>
                <span className="hidden-text">{ch.relationships[0].hidden}</span>
              </div>
            )}

            <div className="suspect-testimony">
              <span className="rel-label">证词：</span>
              <span className="testimony-text">"{ch.testimony.slice(0, 80)}..."</span>
            </div>

            {cluesAbout.length > 0 && (
              <div className="suspect-clue-count">
                📎 已发现 {cluesAbout.length} 条相关线索
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};