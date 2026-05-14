// ─── 案件档案面板 ──
// 回顾已破案件：评分、线索覆盖率、用时统计

import React, { useEffect, useState } from 'react';
import { loadCaseHistory, clearCaseHistory, type CaseRecord } from '../store/saveLoad';

export const CaseArchive: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [records, setRecords] = useState<CaseRecord[]>([]);

  useEffect(() => {
    setRecords(loadCaseHistory());
  }, []);

  const handleClear = () => {
    if (records.length === 0) return;
    if (window.confirm('确定清除全部案件记录？此操作不可恢复。')) {
      clearCaseHistory();
      setRecords([]);
    }
  };

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const solvedCount = records.filter(r => r.solved).length;
  const avgScore = records.length > 0
    ? Math.round(records.reduce((s, r) => s + r.score, 0) / records.length)
    : 0;
  const avgClueRate = records.length > 0
    ? Math.round(records.reduce((s, r) => s + (r.unlockedClues / Math.max(1, r.totalClues)), 0) / records.length * 100)
    : 0;

  return (
    <div className="archive-overlay">
      <div className="archive-panel">
        <div className="archive-header">
          <h2>📁 案件档案</h2>
          <button className="archive-close-btn" onClick={onClose}>✕</button>
        </div>

        {records.length === 0 ? (
          <div className="archive-empty">
            <p>还没有破获任何案件。</p>
            <p>开始调查后，每个案件的结果都会记录在这里。</p>
          </div>
        ) : (
          <>
            <div className="archive-summary">
              <div className="archive-stat">
                <span className="archive-stat-value">{records.length}</span>
                <span className="archive-stat-label">案件总数</span>
              </div>
              <div className="archive-stat">
                <span className="archive-stat-value">{solvedCount}/{records.length}</span>
                <span className="archive-stat-label">破案数</span>
              </div>
              <div className="archive-stat">
                <span className="archive-stat-value">{avgScore}</span>
                <span className="archive-stat-label">平均评分</span>
              </div>
              <div className="archive-stat">
                <span className="archive-stat-value">{avgClueRate}%</span>
                <span className="archive-stat-label">线索收集率</span>
              </div>
            </div>

            <div className="archive-list">
              {records.map((r, i) => (
                <div key={r.id} className={`archive-item ${r.solved ? 'solved' : 'failed'}`}>
                  <div className="archive-item-header">
                    <span className="archive-item-number">#{records.length - i}</span>
                    <span className={`archive-item-status ${r.solved ? 'status-solved' : 'status-failed'}`}>
                      {r.solved ? '✅ 破案' : '❌ 未破'}
                    </span>
                    <span className="archive-item-template">{r.templateTitle}</span>
                    <span className="archive-item-date">{formatDate(r.timestamp)}</span>
                  </div>
                  <div className="archive-item-details">
                    <div className="archive-detail">
                      <span className="detail-label">评分</span>
                      <span className="detail-value">{r.score}</span>
                    </div>
                    <div className="archive-detail">
                      <span className="detail-label">线索</span>
                      <span className="detail-value">{r.unlockedClues}/{r.totalClues}{' '}
                        <span className="detail-sub">(关键 {r.keyCluesFound}/{r.totalKeyClues})</span>
                      </span>
                    </div>
                    <div className="archive-detail">
                      <span className="detail-label">难度</span>
                      <span className="detail-value">{'★'.repeat(r.difficulty)}{'☆'.repeat(5 - r.difficulty)}</span>
                    </div>
                    {!r.solved && r.correctAccusation && (
                      <div className="archive-detail">
                        <span className="detail-label">真凶</span>
                        <span className="detail-value accent">{r.correctAccusation}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="archive-actions">
              <button className="archive-clear-btn" onClick={handleClear}>
                🗑 清除记录
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};