// ─── 教学引导系统 ──

import React, { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';

interface TutorialStep {
  id: string;
  title: string;
  text: string;
  highlight?: string; // CSS selector for highlighted element
  position?: 'top' | 'bottom' | 'left' | 'right';
}

const STEPS: TutorialStep[] = [
  {
    id: 'briefing',
    title: '📋 案件简报',
    text: '每次游戏都会生成一个全新的案件。阅读简报了解死者信息、案发时间和嫌疑人名单。',
  },
  {
    id: 'evidence',
    title: '🔍 证据板',
    text: '这里是证据板——你的主工作区。点击卡片展开线索详情，双击两张卡片可以创建连线，拖拽卡片自由排列位置。',
  },
  {
    id: 'suspects',
    title: '👥 嫌疑人面板',
    text: '右侧面板显示案件嫌疑人。积累足够线索后，可以"深入调查"揭示隐藏关系。',
  },
  {
    id: 'interrogate',
    title: '💬 审讯系统',
    text: '切换到"审讯"标签可以和嫌疑人对话。提问会增加压力值——压力过高时嫌疑人会拒绝回答。高风险问题可能直接解锁关联线索。',
  },
  {
    id: 'skills',
    title: '🌟 技能树',
    text: '破案正确获得技能点。在"技能"标签升级五项侦探能力：观察力、审讯、逻辑推理、直觉和记忆力。',
  },
  {
    id: 'accuse',
    title: '⚖️ 指认凶手',
    text: '收集足够证据后进入推理阶段，然后指认凶手。也可以选择"这里没有凶手"——某些案件真的没有杀人犯。',
  },
];

export const Tutorial: React.FC = () => {
  const currentCase = useGameStore(s => s.currentCase);
  const totalCases = useGameStore(s => s.totalCases);
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);

  // 仅在第一个案件显示教程
  useEffect(() => {
    if (currentCase && totalCases === 0) {
      setVisible(true);
      setStep(0);
    }
  }, [currentCase, totalCases]);

  const next = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      setVisible(false);
    }
  };

  const skip = () => setVisible(false);

  if (!visible) return null;

  const s = STEPS[step];

  return (
    <div className="tutorial-overlay">
      <div className="tutorial-card">
        <div className="tutorial-progress">
          {STEPS.map((_, i) => (
            <div key={i} className={`tutorial-dot ${i === step ? 'active' : i < step ? 'done' : ''}`} />
          ))}
        </div>
        <h3>{s.title}</h3>
        <p>{s.text}</p>
        <div className="tutorial-actions">
          <button className="tutorial-skip" onClick={skip}>
            跳过教程
          </button>
          <button className="tutorial-next" onClick={next}>
            {step < STEPS.length - 1 ? '下一步 →' : '开始探案'}
          </button>
        </div>
      </div>
    </div>
  );
};