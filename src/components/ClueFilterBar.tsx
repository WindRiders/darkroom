// ─── 线索筛选栏 ──

import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import type { ClueType } from '../engine/types';

const ALL_CLUE_TYPES: ClueType[] = ['物证', '证词', '照片', '文件', '监控', '法医报告', '财务记录', '通讯记录'];
const ALL_TAGS = ['关键', '可疑', '矛盾', '反转', '隐藏', '基础信息', '密室', '决定性', '待确认'];

interface Props {
  onFilterChange: (filter: ClueFilter) => void;
}

export interface ClueFilter {
  type: ClueType | null;
  tag: string | null;
  source: string | null;
  unlockedOnly: boolean;
}

export const ClueFilterBar: React.FC<Props> = ({ onFilterChange }) => {
  const currentCase = useGameStore(s => s.currentCase);
  const [filter, setFilter] = useState<ClueFilter>({
    type: null, tag: null, source: null, unlockedOnly: false,
  });

  if (!currentCase) return null;

  const update = (patch: Partial<ClueFilter>) => {
    const next = { ...filter, ...patch };
    setFilter(next);
    onFilterChange(next);
  };

  const isActive = filter.type || filter.tag || filter.source || filter.unlockedOnly;

  return (
    <div className="clue-filter-bar">
      <div className="filter-group">
        <span className="filter-label">类型</span>
        {ALL_CLUE_TYPES.map(t => (
          <button
            key={t}
            className={`filter-chip ${filter.type === t ? 'active' : ''}`}
            onClick={() => update({ type: filter.type === t ? null : t })}
          >
            {t}
          </button>
        ))}
      </div>
      
      <div className="filter-group">
        <span className="filter-label">标签</span>
        <div className="filter-chips-scroll">
          {ALL_TAGS.map(tag => (
            <button
              key={tag}
              className={`filter-chip ${filter.tag === tag ? 'active' : ''}`}
              onClick={() => update({ tag: filter.tag === tag ? null : tag })}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <button
          className={`filter-chip toggle ${filter.unlockedOnly ? 'active' : ''}`}
          onClick={() => update({ unlockedOnly: !filter.unlockedOnly })}
        >
          {filter.unlockedOnly ? '🔓 仅已解锁' : '🔒 显示全部'}
        </button>
        {isActive && (
          <button className="filter-chip clear" onClick={() => update({ type: null, tag: null, source: null, unlockedOnly: false })}>
            ✕ 清除筛选
          </button>
        )}
      </div>
    </div>
  );
};