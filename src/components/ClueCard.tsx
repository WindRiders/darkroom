// ─── 线索卡片组件 ───

import React, { useState } from 'react';
import type { Clue } from '../engine/types';
import { useGameStore } from '../store/gameStore';

interface ClueCardProps {
  clue: Clue;
  isUnlocked: boolean;
  isFocused: boolean;
  onDragStart?: (e: React.MouseEvent, clueId: string) => void;
}

export const ClueCard: React.FC<ClueCardProps> = ({ clue, isUnlocked, isFocused, onDragStart }) => {
  const [expanded, setExpanded] = useState(false);
  const unlockClue = useGameStore(s => s.unlockClue);
  const focusClue = useGameStore(s => s.focusClue);

  const handleClick = () => {
    if (isUnlocked) {
      setExpanded(!expanded);
      focusClue(isFocused ? null : clue.id);
    }
  };

  const handleUnlock = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isUnlocked) {
      unlockClue(clue.id);
    }
  };

  const typeIcons: Record<string, string> = {
    '物证': '🔍',
    '证词': '💬',
    '照片': '📷',
    '文件': '📄',
    '监控': '📹',
    '法医报告': '🔬',
    '财务记录': '💰',
    '通讯记录': '📱',
  };

  const tagColors: Record<string, string> = {
    '关键': '#e74c3c',
    '可疑': '#e67e22',
    '矛盾': '#9b59b6',
    '反转': '#e74c3c',
    '隐藏': '#2c3e50',
    '基础信息': '#7f8c8d',
    '密室': '#c0392b',
    '决定性': '#c0392b',
    '待确认': '#95a5a6',
  };

  if (!isUnlocked) {
    return (
      <div className="clue-card locked" onClick={handleUnlock} title="点击解锁此线索">
        <div className="clue-card-icon">❓</div>
        <div className="clue-card-title locked-text">
          {clue.prerequisite ? '🔒 待解锁线索' : '🔓 可解锁线索'}
        </div>
        <div className="clue-card-hint">需要调查</div>
      </div>
    );
  }

  return (
    <div
      className={`clue-card ${isFocused ? 'focused' : ''} ${clue.isKey ? 'key-clue' : ''} ${clue.isMisleading ? 'misleading' : ''}`}
      onClick={handleClick}
      onMouseDown={(e) => onDragStart?.(e, clue.id)}
    >
      <div className="clue-card-header">
        <span className="clue-card-icon">{typeIcons[clue.type] || '📌'}</span>
        <span className="clue-card-type">{clue.type}</span>
        <div className="clue-card-tags">
          {clue.tags.map(tag => (
            <span
              key={tag}
              className="clue-tag"
              style={{ background: tagColors[tag] || '#666' }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
      
      <div className="clue-card-title">{clue.title}</div>
      
      {expanded && (
        <div className="clue-card-detail">
          <p>{clue.description}</p>
          {clue.source !== '现场' && (
            <div className="clue-card-source">
              来源：{clue.source === '现场' ? '案发现场' : '嫌疑人'}
            </div>
          )}
        </div>
      )}

      {!expanded && (
        <div className="clue-card-preview">
          {clue.description.slice(0, 60)}...
        </div>
      )}
    </div>
  );
};