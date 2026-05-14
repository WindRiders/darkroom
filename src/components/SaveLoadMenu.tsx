// ─── 存档管理面板 ──

import React, { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { getSaveInfo } from '../store/saveLoad';

export const SaveLoadMenu: React.FC = () => {
  const saveCurrentGame = useGameStore(s => s.saveCurrentGame);
  const loadSavedGame = useGameStore(s => s.loadSavedGame);
  const deleteCurrentSave = useGameStore(s => s.deleteCurrentSave);
  const hasExistingSave = useGameStore(s => s.hasExistingSave);
  const startNewCase = useGameStore(s => s.startNewCase);
  const currentCase = useGameStore(s => s.currentCase);

  const [saved, setSaved] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [showConfirm, setShowConfirm] = useState<'delete' | 'new' | null>(null);
  const [saveInfo, setSaveInfo] = useState<ReturnType<typeof getSaveInfo>>(null);

  useEffect(() => {
    setSaveInfo(getSaveInfo());
  }, []);

  const handleSave = () => {
    const ok = saveCurrentGame();
    if (ok) {
      setSaved(true);
      setSaveInfo(getSaveInfo());
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const handleLoad = () => {
    const ok = loadSavedGame();
    if (ok) {
      setLoaded(true);
      setTimeout(() => setLoaded(false), 2000);
    }
  };

  const handleDelete = () => {
    deleteCurrentSave();
    setDeleted(true);
    setShowConfirm(null);
    setSaveInfo(null);
    setTimeout(() => setDeleted(false), 2000);
  };

  const handleNewGame = () => {
    startNewCase();
    setShowConfirm(null);
  };

  return (
    <div className="save-load-menu">
      <h3>💾 存档管理</h3>

      {saveInfo && (
        <div className="save-info">
          <div>当前存档：{saveInfo.caseTitle}</div>
          <div>阶段：{saveInfo.phase}</div>
          <div>时间：{new Date(saveInfo.timestamp).toLocaleString()}</div>
        </div>
      )}

      <div className="save-buttons">
        <button onClick={handleSave} disabled={!currentCase}>
          💾 保存当前进度
        </button>

        {hasExistingSave() && (
          <button onClick={handleLoad}>
            📂 读取存档
          </button>
        )}

        {hasExistingSave() && (
          <button onClick={() => setShowConfirm('delete')} className="danger">
            🗑️ 删除存档
          </button>
        )}
      </div>

      <div className="save-buttons secondary">
        <button onClick={() => setShowConfirm('new')} className="new-game-btn">
          🆕 新游戏
        </button>
      </div>

      {saved && <div className="save-toast">✅ 存档已保存</div>}
      {loaded && <div className="save-toast">📂 存档已读取</div>}
      {deleted && <div className="save-toast">🗑️ 存档已删除</div>}

      {showConfirm && (
        <div className="confirm-overlay">
          <div className="confirm-dialog">
            <h3>{showConfirm === 'delete' ? '确认删除存档' : '确认开始新游戏'}</h3>
            <p>
              {showConfirm === 'delete'
                ? '删除后存档将无法恢复。'
                : '当前进度将会丢失（可先保存）。'}
            </p>
            <div className="confirm-buttons">
              <button className="btn-cancel" onClick={() => setShowConfirm(null)}>取消</button>
              <button className="btn-confirm" onClick={showConfirm === 'delete' ? handleDelete : handleNewGame}>
                确认
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};