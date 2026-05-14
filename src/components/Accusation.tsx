// ─── 指认面板 ──

import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';

export const AccusationPanel: React.FC = () => {
  const currentCase = useGameStore(s => s.currentCase);
  const unlockedIds = useGameStore(s => s.unlockedClueIds);
  const makeAccusation = useGameStore(s => s.makeAccusation);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  if (!currentCase) return null;

  const unlockedClues = currentCase.clues.filter(c => unlockedIds.has(c.id));
  const keyClues = unlockedClues.filter(c => c.isKey);

  const handleAccuse = () => {
    if (selectedId) {
      makeAccusation(selectedId);
    }
  };

  return (
    <div className="accusation-panel">
      <h2>⚖️ 指认凶手</h2>
      
      <div className="accusation-info">
        <p>选择你认为的凶手。提交后将无法更改。</p>
        <div className="evidence-summary">
          <span>📋 已收集线索：{unlockedClues.length}/{currentCase.clues.length}</span>
          <span>🔑 关键线索：{keyClues.length}</span>
        </div>
      </div>

      <div className="accusation-choices">
        {currentCase.characters.map(ch => (
          <div
            key={ch.id}
            className={`accusation-choice ${selectedId === ch.id ? 'selected' : ''}`}
            onClick={() => { setSelectedId(ch.id); setShowConfirm(false); }}
          >
            <div className="choice-radio">
              {selectedId === ch.id ? '●' : '○'}
            </div>
            <div className="choice-info">
              <div className="choice-name">{ch.name}</div>
              <div className="choice-detail">{ch.age}岁 · {ch.occupation}</div>
              <div className="choice-motive">动机：{ch.motiveDetail}</div>
            </div>
          </div>
        ))}

        {/* 特殊选项：没有凶手 */}
        <div
          className={`accusation-choice special ${selectedId === '__no_killer' ? 'selected' : ''}`}
          onClick={() => { setSelectedId('__no_killer'); setShowConfirm(false); }}
        >
          <div className="choice-radio">
            {selectedId === '__no_killer' ? '●' : '○'}
          </div>
          <div className="choice-info">
            <div className="choice-name">这里没有凶手</div>
            <div className="choice-detail">
              死者自己策划了这起事件
            </div>
          </div>
        </div>
      </div>

      {selectedId && !showConfirm && (
        <button className="confirm-accuse-btn" onClick={() => setShowConfirm(true)}>
          确认指认
        </button>
      )}

      {showConfirm && (
        <div className="confirm-overlay">
          <div className="confirm-dialog">
            <h3>确认指认</h3>
            <p>
              {selectedId === '__no_killer'
                ? '你确定要指认"没有凶手——死者策划了自己的死亡"？'
                : `你确定要指认 ${currentCase.characters.find(c => c.id === selectedId)?.name} 吗？`
              }
            </p>
            <p className="confirm-warning">此操作不可撤销。</p>
            <div className="confirm-buttons">
              <button className="btn-cancel" onClick={() => setShowConfirm(false)}>取消</button>
              <button className="btn-confirm" onClick={handleAccuse}>确认</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};