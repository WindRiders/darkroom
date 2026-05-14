// ─── 证据板组件 ───

import React, { useState, useCallback, useEffect } from 'react';
import { ClueCard } from './ClueCard';
import { useGameStore } from '../store/gameStore';
import type { ClueFilter } from './ClueFilterBar';

interface CardPosition { clueId: string; x: number; y: number; }

interface EvidenceBoardProps { clueFilter?: ClueFilter; }

export const EvidenceBoard: React.FC<EvidenceBoardProps> = ({ clueFilter }) => {
  const currentCase = useGameStore(s => s.currentCase);
  const unlockedIds = useGameStore(s => s.unlockedClueIds);
  const connections = useGameStore(s => s.connectedClueIds);
  const focusedClueId = useGameStore(s => s.focusedClueId);
  const addConnection = useGameStore(s => s.addConnection);
  const removeConnection = useGameStore(s => s.removeConnection);
  const focusClue = useGameStore(s => s.focusClue);

  const [cardPositions, setCardPositions] = useState<CardPosition[]>([]);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [connecting, setConnecting] = useState<string | null>(null);
  const boardAreas = [
    { id: 'area_suspect', label: '🏴 可疑', x: 50, y: 50, w: 300, h: 200 },
    { id: 'area_key', label: '🔑 关键', x: 400, y: 50, w: 300, h: 200 },
    { id: 'area_exclude', label: '✅ 已排除', x: 750, y: 50, w: 300, h: 200 },
    { id: 'area_unknown', label: '❓ 待整理', x: 50, y: 300, w: 950, h: 250 },
  ];

  const snapToGrid = (val: number, grid = 20) => Math.round(val / grid) * grid;

  // 过滤后的线索列表
  const filteredClues = React.useMemo(() => {
    if (!currentCase || !clueFilter) return currentCase?.clues || [];
    const { type, tag, source, unlockedOnly } = clueFilter;
    return currentCase.clues.filter(c => {
      if (type && c.type !== type) return false;
      if (tag && !c.tags.includes(tag)) return false;
      if (source && c.source !== source) return false;
      if (unlockedOnly && !unlockedIds.has(c.id)) return false;
      return true;
    });
  }, [currentCase, clueFilter, unlockedIds]);

  // 初始化卡片位置
  useEffect(() => {
    if (!currentCase) return;
    const unlocked = currentCase.clues.filter(c => unlockedIds.has(c.id));
    const existing = cardPositions.filter(p => unlockedIds.has(p.clueId));
    const newCards = unlocked.filter(c => !existing.find(p => p.clueId === c.id));
    if (newCards.length > 0) {
      const cols = Math.min(4, Math.ceil(Math.sqrt(unlocked.length)));
      const newPositions = newCards.map((c, i) => {
        const col = i % cols;
        return { clueId: c.id, x: snapToGrid(60 + col * 250), y: snapToGrid(360 + Math.floor(i / cols) * 140) };
      });
      setCardPositions([...existing, ...newPositions]);
    }
  }, [unlockedIds.size, currentCase]);

  const getCardPos = (clueId: string) => cardPositions.find(p => p.clueId === clueId);

  const handleDragStart = useCallback((e: React.MouseEvent, clueId: string) => {
    const pos = getCardPos(clueId);
    if (!pos) return;
    setDragging(clueId);
    setDragOffset({ x: e.clientX - pos.x, y: e.clientY - pos.y });
    e.preventDefault();
  }, [cardPositions]);

  useEffect(() => {
    if (!dragging) return;
    const move = (e: MouseEvent) => {
      setCardPositions(prev => prev.map(p => p.clueId === dragging
        ? { ...p, x: e.clientX - dragOffset.x, y: e.clientY - dragOffset.y } : p));
    };
    const up = () => {
      setCardPositions(prev => prev.map(p => p.clueId === dragging
        ? { ...p, x: snapToGrid(p.x), y: snapToGrid(p.y) } : p));
      setDragging(null);
      setConnecting(null);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    return () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
  }, [dragging, dragOffset]);

  const handleConnectStart = (clueId: string) => {
    if (connecting === clueId) { setConnecting(null); }
    else if (connecting) {
      if (!connections.find(c => (c.from === connecting && c.to === clueId) || (c.from === clueId && c.to === connecting))) {
        addConnection({ id: `conn_${Date.now()}`, from: connecting, to: clueId, label: '关联', createdByPlayer: true });
      }
      setConnecting(null);
    } else { setConnecting(clueId); }
  };

  if (!currentCase) return <div className="evidence-board empty"><div className="board-empty-text">没有活跃案件</div></div>;

  const displayClues = clueFilter && (clueFilter.type || clueFilter.tag || clueFilter.unlockedOnly)
    ? filteredClues
    : currentCase.clues;

  return (
    <div className="evidence-board" onClick={() => focusClue(null)}>
      {boardAreas.map(a => (
        <div key={a.id} className="board-area" style={{ left: a.x, top: a.y, width: a.w, height: a.h }}>
          <span className="board-area-label">{a.label}</span>
        </div>
      ))}
      <svg className="board-svg">
        {connections.map(conn => {
          const fp = getCardPos(conn.from), tp = getCardPos(conn.to);
          if (!fp || !tp) return null;
          const fx = fp.x + 100, fy = fp.y + 40, tx = tp.x + 100, ty = tp.y + 40, mx = (fx + tx) / 2;
          return (
            <g key={conn.id}>
              <line x1={fx} y1={fy} x2={tx} y2={ty} stroke={conn.label === '矛盾' ? '#e74c3c' : conn.label === '支持' ? '#2ecc71' : '#3498db'} strokeWidth="2" strokeDasharray={conn.label === '矛盾' ? '5,3' : 'none'} opacity={0.7} />
              <text x={mx} y={(fy + ty) / 2 - 6} textAnchor="middle" fill="#aaa" fontSize="11">{conn.label}</text>
              <circle cx={mx} cy={(fy + ty) / 2 + 5} r="8" fill="transparent" style={{ cursor: 'pointer' }} onClick={e => { e.stopPropagation(); removeConnection(conn.id); }}>
                <title>点击删除连线</title>
              </circle>
            </g>
          );
        })}
      </svg>
      {displayClues.map(clue => {
        const isUnlocked = unlockedIds.has(clue.id);
        const pos = getCardPos(clue.id);
        const isDragging = dragging === clue.id;
        return (
          <div key={clue.id} className={`board-card-wrapper ${isDragging ? 'dragging' : ''} ${connecting === clue.id ? 'connecting' : ''}`}
            style={{ position: 'absolute', left: pos?.x || 0, top: pos?.y || 0, zIndex: isDragging ? 100 : isUnlocked ? 10 : 5, cursor: isDragging ? 'grabbing' : 'grab' }}
            onDoubleClick={e => { e.stopPropagation(); handleConnectStart(clue.id); }}
            onClick={e => e.stopPropagation()}>
            <ClueCard clue={clue} isUnlocked={isUnlocked} isFocused={focusedClueId === clue.id} onDragStart={handleDragStart} />
            {isUnlocked && <button className={`connect-btn ${connecting === clue.id ? 'active' : ''}`} onClick={e => { e.stopPropagation(); handleConnectStart(clue.id); }}>{connecting === clue.id ? '⚡' : '🔗'}</button>}
          </div>
        );
      })}
    </div>
  );
};