// ─── 标题画面 ──

import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { hasSave, getSaveInfo } from '../store/saveLoad';
import { soundEngine } from '../engine/sound';
import { CASE_TEMPLATES } from '../engine/templates';
import type { CaseTemplateId } from '../engine/types';
import { CaseArchive } from './CaseArchive';

export const TitleScreen: React.FC = () => {
  const startNewCase = useGameStore(s => s.startNewCase);
  const loadSavedGame = useGameStore(s => s.loadSavedGame);
  const skillPoints = useGameStore(s => s.skillPoints);
  const solvedCases = useGameStore(s => s.solvedCases);
  const totalCases = useGameStore(s => s.totalCases);
  const difficulty = useGameStore(s => s.difficulty);
  const availableTemplates = useGameStore(s => s.availableTemplates);

  const [hasExistingSave, setHasExistingSave] = useState(false);
  const [saveInfo, setSaveInfo] = useState<ReturnType<typeof getSaveInfo>>(null);
  const [showTemplateSelect, setShowTemplateSelect] = useState(false);
  const [showArchive, setShowArchive] = useState(false);

  useEffect(() => {
    const exists = hasSave();
    setHasExistingSave(exists);
    if (exists) setSaveInfo(getSaveInfo());
    // 标题画面切换到环境音
    soundEngine.playAmbient('rain');
  }, []);

  const handleNewGame = (templateId?: CaseTemplateId) => {
    soundEngine.play('page_turn');
    startNewCase(templateId);
  };

  const handleContinue = () => {
    soundEngine.play('page_turn');
    loadSavedGame();
  };

  return (
    <div className="title-screen">
      {showArchive && <CaseArchive onClose={() => setShowArchive(false)} />}
      <div className="title-content">
        <div className="title-logo">
          <span className="title-icon">🔍</span>
          <h1>暗室</h1>
          <span className="title-subtitle">Darkroom</span>
        </div>

        <p className="title-tagline">
          每一次调查，都是一个不同的真相。<br/>
          线索在墙上散落，证词在耳边回响。<br/>
          拼凑它们——或者被它们吞噬。
        </p>

        <div className="title-actions">
          <button className="title-btn primary" onClick={() => setShowTemplateSelect(true)}>
            🆕 新案件
          </button>

          {hasExistingSave && (
            <button className="title-btn secondary" onClick={handleContinue}>
              📂 继续调查
              {saveInfo && (
                <span className="save-hint">— {saveInfo.caseTitle}</span>
              )}
            </button>
          )}

          {totalCases > 0 && (
            <button className="title-btn secondary" onClick={() => setShowArchive(true)}>
              📁 案件档案
            </button>
          )}
        </div>

        {showTemplateSelect && (
          <div className="template-select">
            <h3>选择案件类型</h3>
            <div className="template-grid">
              {Object.values(CASE_TEMPLATES)
                .filter(t => availableTemplates.includes(t.id))
                .map(t => (
                  <button
                    key={t.id}
                    className="template-card"
                    onClick={() => handleNewGame(t.id)}
                  >
                    <div className="template-card-title">{t.title}</div>
                    <div className="template-card-desc">{t.description}</div>
                  </button>
                ))}
              <button
                className="template-card random"
                onClick={() => handleNewGame()}
              >
                <div className="template-card-title">🎲 随机案件</div>
                <div className="template-card-desc">让命运决定今天的谜题</div>
              </button>
            </div>
            <button className="back-btn" onClick={() => setShowTemplateSelect(false)}>
              返回
            </button>
          </div>
        )}

        <div className="title-stats">
          {totalCases > 0 && (
            <>
              <div className="stat">
                <span className="stat-value">{solvedCases}/{totalCases}</span>
                <span className="stat-label">破案率</span>
              </div>
              <div className="stat">
                <span className="stat-value">{'★'.repeat(difficulty)}</span>
                <span className="stat-label">当前难度</span>
              </div>
              <div className="stat">
                <span className="stat-value">{skillPoints}</span>
                <span className="stat-label">可用技能点</span>
              </div>
            </>
          )}
        </div>

        <div className="title-footer">
          「真相从不只有一个，只是有些真相更难以直视。」
        </div>
      </div>
    </div>
  );
};