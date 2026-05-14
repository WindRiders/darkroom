// ─── 裁决结果画面 ──

import React from 'react';
import { useGameStore } from '../store/gameStore';

export const Verdict: React.FC = () => {
  const currentCase = useGameStore(s => s.currentCase);
  const accusationResult = useGameStore(s => s.accusationResult);
  const unlockedIds = useGameStore(s => s.unlockedClueIds);
  const startNewCase = useGameStore(s => s.startNewCase);
  const totalCases = useGameStore(s => s.totalCases);
  const solvedCases = useGameStore(s => s.solvedCases);
  const skillPoints = useGameStore(s => s.skillPoints);

  if (!currentCase || !accusationResult) return null;

  const accused = accusationResult.accusedId === '__no_killer'
    ? null
    : currentCase.characters.find(c => c.id === accusationResult.accusedId);

  const realKiller = currentCase.characters.find(c => c.isGuilty);

  // 计算遗漏的关键线索
  const missedKeyClues = currentCase.clues.filter(
    c => c.isKey && !unlockedIds.has(c.id)
  );
  const missedClues = currentCase.clues.filter(
    c => !c.isKey && !unlockedIds.has(c.id)
  );

  const scoreColor =
    accusationResult.score >= 80 ? '#2ecc71' :
    accusationResult.score >= 50 ? '#f39c12' : '#e74c3c';

  const pointsEarned = accusationResult.isCorrect
    ? (accusationResult.score >= 80 ? 2 : 1)
    : 0;

  return (
    <div className="verdict-screen">
      <div className="verdict-stamp">
        {accusationResult.isCorrect ? '✓ 指认成立' : '✗ 指认有误'}
      </div>

      <div className="verdict-score" style={{ color: scoreColor }}>
        {accusationResult.score}
        <span className="score-label">/100</span>
      </div>

      <div className="verdict-details">
        <div className="verdict-item">
          <span className="label">指认对象：</span>
          <span>{accused?.name || '死者本人（无凶手论）'}</span>
        </div>
        {accused && (
          <div className="verdict-item">
            <span className="label">职业：</span>
            <span>{accused.occupation}</span>
          </div>
        )}
        {realKiller && (
          <div className={`verdict-item ${accusationResult.isCorrect ? 'correct' : 'incorrect'}`}>
            <span className="label">{accusationResult.isCorrect ? '确认：' : '真凶：'}</span>
            <span>{realKiller.name}</span>
          </div>
        )}
      </div>

      {pointsEarned > 0 && (
        <div className="verdict-reward">
          🌟 获得 <strong>{pointsEarned}</strong> 个技能点
          {accusationResult.score >= 80 && '（完美推理额外奖励）'}
        </div>
      )}

      <div className="verdict-feedback">
        <p>{accusationResult.feedback}</p>
      </div>

      <div className="verdict-truth">
        <h3>真相</h3>
        <p>{currentCase.truth}</p>
      </div>

      {(missedKeyClues.length > 0 || missedClues.length > 0) && (
        <div className="verdict-missed">
          <h4>🔍 未发现的线索</h4>
          {missedKeyClues.map(c => (
            <div key={c.id} className="missed-clue key">
              <span className="missed-tag">关键</span>
              {c.title} — {c.description.slice(0, 60)}...
            </div>
          ))}
          {missedClues.slice(0, 3).map(c => (
            <div key={c.id} className="missed-clue">
              {c.title} — {c.description.slice(0, 60)}...
            </div>
          ))}
          {missedClues.length > 3 && (
            <div className="missed-more">...还有 {missedClues.length - 3} 条线索未被发现</div>
          )}
        </div>
      )}

      <div className="verdict-stats">
        <span>📊 案件记录：{solvedCases}/{totalCases}</span>
        <span>⭐ 可用技能点：{skillPoints}</span>
      </div>

      <button className="new-case-btn" onClick={() => startNewCase()}>
        返回标题画面
      </button>
    </div>
  );
};