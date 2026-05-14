// ─── 主游戏循环控制器 ──

import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { Briefing } from './Briefing';
import { EvidenceBoard } from './EvidenceBoard';
import { SuspectPanel } from './SuspectPanel';
import { AccusationPanel } from './Accusation';
import { Verdict } from './Verdict';
import { InterrogationPanel } from './InterrogationPanel';
import { SkillTree } from './SkillTree';
import { SaveLoadMenu } from './SaveLoadMenu';
import { TitleScreen } from './TitleScreen';
import { Tutorial } from './Tutorial';
import { ClueFilterBar, type ClueFilter } from './ClueFilterBar';
import { soundEngine } from '../engine/sound';

type SideTab = 'suspects' | 'interrogate' | 'skills' | 'save';

export const GameLoop: React.FC = () => {
  const phase = useGameStore(s => s.phase);
  const currentCase = useGameStore(s => s.currentCase);
  const setPhase = useGameStore(s => s.setPhase);
  const saveCurrentGame = useGameStore(s => s.saveCurrentGame);

  const [sideTab, setSideTab] = useState<SideTab>('suspects');
  const [soundOn, setSoundOn] = useState(true);
  const [ambientStarted, setAmbientStarted] = useState(false);
  const [showReturnConfirm, setShowReturnConfirm] = useState(false);
  const [clueFilter, setClueFilter] = useState<ClueFilter>({
    type: null, tag: null, source: null, unlockedOnly: false,
  });

  // 启动环境音
  useEffect(() => {
    if (currentCase && !ambientStarted) {
      const ambientTypes: ('rain' | 'hum' | 'wind')[] = ['rain', 'hum', 'wind'];
      soundEngine.playAmbient(ambientTypes[Math.floor(Math.random() * ambientTypes.length)]);
      setAmbientStarted(true);
    }
  }, [currentCase]);

  const toggleSound = () => {
    const nowOn = soundEngine.toggle();
    setSoundOn(nowOn);
    if (nowOn && !ambientStarted) {
      soundEngine.playAmbient('rain');
      setAmbientStarted(true);
    }
  };

  const handleReturnToTitle = () => {
    saveCurrentGame();
    soundEngine.play('door_close');
    useGameStore.setState({
      currentCase: null,
      phase: 'briefing',
      unlockedClueIds: new Set(),
      connectedClueIds: [],
      focusedClueId: null,
      revealedCharacterIds: new Set(),
      accusationResult: null,
    });
    setShowReturnConfirm(false);
  };

  if (!currentCase) {
    return <TitleScreen />;
  }

  return (
    <div className="game-loop">
      {/* 顶部状态栏 */}
      <header className="game-header">
        <div className="header-left">
          <span className="game-logo">🔍 暗室</span>
          <span className="case-id">#{currentCase.id.slice(-6)}</span>
          <span className="diff-badge" title="当前难度">
            {'★'.repeat(currentCase.difficulty)}{'☆'.repeat(5 - currentCase.difficulty)}
          </span>
        </div>
        <div className="header-center">
          <span className="case-title-header">{currentCase.title}</span>
        </div>
        <div className="header-right">
          <button className="return-btn" onClick={() => setShowReturnConfirm(true)} title="保存并返回标题">
            🏠
          </button>
          <button className="sound-toggle" onClick={toggleSound} title={soundOn ? '关闭音效' : '开启音效'}>
            {soundOn ? '🔊' : '🔇'}
          </button>
          <PhaseIndicator phase={phase} />
        </div>
      </header>

      {/* 返回标题确认 */}
      {showReturnConfirm && (
        <div className="confirm-overlay">
          <div className="confirm-dialog">
            <h3>返回标题画面</h3>
            <p>当前进度将被自动保存。确定返回？</p>
            <div className="confirm-buttons">
              <button className="btn-cancel" onClick={() => setShowReturnConfirm(false)}>取消</button>
              <button className="btn-confirm" onClick={handleReturnToTitle}>确认</button>
            </div>
          </div>
        </div>
      )}

      {/* 教学引导 */}
      <Tutorial />

      {/* 主体内容 */}
      <main className="game-main">
        {phase === 'briefing' && <Briefing />}
        
        {(phase === 'investigation' || phase === 'reasoning') && (
          <div className="investigation-layout">
            <div className="board-container">
              <ClueFilterBar onFilterChange={setClueFilter} />
              <EvidenceBoard clueFilter={clueFilter} />
            </div>
            <aside className="side-panel">
              <div className="side-tabs">
                <button className={`side-tab ${sideTab === 'suspects' ? 'active' : ''}`} onClick={() => setSideTab('suspects')}>
                  👥 嫌疑人
                </button>
                <button className={`side-tab ${sideTab === 'interrogate' ? 'active' : ''}`} onClick={() => setSideTab('interrogate')}>
                  💬 审讯
                </button>
                <button className={`side-tab ${sideTab === 'skills' ? 'active' : ''}`} onClick={() => setSideTab('skills')}>
                  🌟 技能
                </button>
                <button className={`side-tab ${sideTab === 'save' ? 'active' : ''}`} onClick={() => setSideTab('save')}>
                  💾 存档
                </button>
              </div>

              <div className="side-content">
                {sideTab === 'suspects' && <SuspectPanel />}
                {sideTab === 'interrogate' && <InterrogationPanel />}
                {sideTab === 'skills' && <SkillTree />}
                {sideTab === 'save' && <SaveLoadMenu />}
              </div>

              <div className="phase-actions">
                {phase === 'investigation' && (
                  <button className="phase-btn reasoning" onClick={() => { soundEngine.play('page_turn'); setPhase('reasoning'); }}>
                    进入推理阶段
                  </button>
                )}
                {phase === 'reasoning' && (
                  <button className="phase-btn accuse" onClick={() => { soundEngine.play('accusation'); setPhase('accusation'); }}>
                    指认凶手 ➤
                  </button>
                )}
                <button className="phase-btn back" onClick={() => setPhase(phase === 'reasoning' ? 'investigation' : 'reasoning')}>
                  {phase === 'reasoning' ? '← 返回调查' : '→ 推理模式'}
                </button>
              </div>
            </aside>
          </div>
        )}

        {phase === 'accusation' && <AccusationPanel />}
        {phase === 'verdict' && <Verdict />}
      </main>
    </div>
  );
};

const PhaseIndicator: React.FC<{ phase: string }> = ({ phase }) => {
  const phases: Record<string, string> = {
    briefing: '📋 案件简报', investigation: '🔍 调查中', reasoning: '🧩 推理分析',
    accusation: '⚖️ 指认凶手', verdict: '📜 结果',
  };
  return <div className="phase-indicator">{phases[phase] || phase}</div>;
};