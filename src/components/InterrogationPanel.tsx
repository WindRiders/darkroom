// ─── 审讯系统 ──

import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';

interface Question {
  id: string;
  text: string;
  response: string;
  revealsInfo: boolean;
  riskLevel: 'low' | 'medium' | 'high';
}

interface InterrogationState {
  subjectId: string;
  askedQuestions: Set<string>;
  lastResponse: string | null;
  tension: number; // 0-100, 越高嫌疑人越抗拒
}

export const InterrogationPanel: React.FC = () => {
  const currentCase = useGameStore(s => s.currentCase);
  const revealedIds = useGameStore(s => s.revealedCharacterIds);
  const unlockedIds = useGameStore(s => s.unlockedClueIds);
  const skills = useGameStore(s => s.skills);

  const [interrogation, setInterrogation] = useState<InterrogationState | null>(null);

  if (!currentCase) return null;

  const generateQuestions = (charId: string): Question[] => {
    const ch = currentCase.characters.find(c => c.id === charId);
    if (!ch) return [];

    const isRevealed = revealedIds.has(charId);
    const cluesAbout = currentCase.clues.filter(
      c => c.source === charId && unlockedIds.has(c.id)
    );

    const questions: Question[] = [
      {
        id: 'alibi',
        text: '案发时你在哪里？',
        response: ch.testimony,
        revealsInfo: false,
        riskLevel: 'low',
      },
      {
        id: 'relationship',
        text: `你和${currentCase.victim.name}是什么关系？`,
        response: isRevealed
          ? `${ch.relationships[0].surface}。但其实……${ch.relationships[0].hidden}`
          : `我们只是${ch.relationships[0].surface}，没什么特别的。`,
        revealsInfo: isRevealed,
        riskLevel: 'low',
      },
      {
        id: 'motive',
        text: '你认为谁最有动机做这件事？',
        response: ch.isGuilty
          ? `我不确定……也许每个人都有理由吧。但你不能只看动机，要看证据。`
          : ch.isFramed
            ? `有人在针对我。我不知道是谁，但那些证据都是假的。你应该查查${currentCase.characters.filter(c => c.isGuilty)[0]?.name || '其他人'}。`
            : `我不好说。但我觉得${currentCase.characters.filter(c => c !== ch)[0]?.name || '某些人'}那天有点反常。`,
        revealsInfo: cluesAbout.length >= 1,
        riskLevel: 'medium',
      },
      {
        id: 'contradiction',
        text: cluesAbout.length >= 2
          ? `你之前的陈述和证据有矛盾。能解释一下吗？`
          : '你有什么事瞒着我们吗？',
        response: ch.isGuilty
          ? `${ch.name}沉默了几秒。「……没有。」但眼神飘忽，手指不停地敲着桌面。`
          : ch.isAccomplice
            ? `${ch.name}叹了口气。「有些事不是我能说的。不是我不想说——是我不能说。你们自己查吧。」`
            : `「没有。」但说完之后，${ch.name}避开了你的视线。`,
        revealsInfo: cluesAbout.length >= 2,
        riskLevel: 'high',
      },
    ];

    // 审讯技能解锁额外问题
    if (skills.interrogation >= 2) {
      questions.push({
        id: 'deep_question',
        text: `（审讯技能）看着我——${currentCase.victim.name}死的那天晚上，你到底看到了什么？`,
        response: ch.isGuilty
          ? `${ch.name}的手开始颤抖。「我……我看到了自己。」（这句话几乎是在耳语——它比任何供词都更接近真相。）`
          : `${ch.name}盯着桌面看了很久。「我看到了不该看到的东西。但我说出来，你会相信吗？」`,
        revealsInfo: true,
        riskLevel: 'high',
      });
    }

    return questions;
  };

  const startInterrogation = (charId: string) => {
    setInterrogation({
      subjectId: charId,
      askedQuestions: new Set(),
      lastResponse: null,
      tension: 20,
    });
  };

  const askQuestion = (q: Question) => {
    if (!interrogation) return;

    const newAsked = new Set(interrogation.askedQuestions);
    newAsked.add(q.id);

    const tensionAdd = q.riskLevel === 'high' ? 30 : q.riskLevel === 'medium' ? 15 : 5;
    const newTension = Math.min(100, interrogation.tension + tensionAdd);

    setInterrogation({
      ...interrogation,
      askedQuestions: newAsked,
      lastResponse: q.response,
      tension: newTension,
    });

    // 如果揭示了信息，标记角色
    if (q.revealsInfo) {
      useGameStore.getState().revealCharacter(interrogation.subjectId);
      
      // 高风险问题成功：解锁一条关联线索
      if (q.riskLevel === 'high' || (q.riskLevel === 'medium' && Math.random() > 0.5)) {
        const store = useGameStore.getState();
        const relatedClue = store.currentCase?.clues.find(
          c => c.source === interrogation.subjectId && !store.unlockedClueIds.has(c.id)
        );
        if (relatedClue) {
          store.unlockClue(relatedClue.id);
        }
      }
    }
  };

  const endInterrogation = () => {
    setInterrogation(null);
  };

  // 如果正在审讯某个人
  if (interrogation) {
    const ch = currentCase.characters.find(c => c.id === interrogation.subjectId);
    if (!ch) return null;

    const questions = generateQuestions(interrogation.subjectId);
    const unaskedQuestions = questions.filter(q => !interrogation.askedQuestions.has(q.id));

    const tensionColor = interrogation.tension > 70 ? '#e74c3c' : interrogation.tension > 40 ? '#f39c12' : '#2ecc71';

    return (
      <div className="interrogation-panel">
        <div className="interrogation-header">
          <h3>🔍 审讯中：{ch.name}</h3>
          <button onClick={endInterrogation}>结束审讯</button>
        </div>

        <div className="tension-bar">
          <div className="tension-label">压力指数</div>
          <div className="tension-track">
            <div
              className="tension-fill"
              style={{ width: `${interrogation.tension}%`, background: tensionColor }}
            />
          </div>
          <span style={{ color: tensionColor }}>{interrogation.tension}/100</span>
        </div>

        {interrogation.lastResponse && (
          <div className="interrogation-response">
            <div className="response-label">{ch.name}：</div>
            <p>{interrogation.lastResponse}</p>
          </div>
        )}

        {unaskedQuestions.length > 0 && (
          <div className="interrogation-questions">
            <h4>可提问：</h4>
            {unaskedQuestions.map(q => (
              <button
                key={q.id}
                className={`question-btn risk-${q.riskLevel}`}
                onClick={() => askQuestion(q)}
              >
                <span className="risk-badge">{q.riskLevel === 'high' ? '⚠️' : q.riskLevel === 'medium' ? '•' : ''}</span>
                {q.text}
              </button>
            ))}
          </div>
        )}

        {unaskedQuestions.length === 0 && (
          <div className="interrogation-done">
            <p>{ch.name}不再回答了。你从这次审讯中得到了该得到的信息。</p>
          </div>
        )}
      </div>
    );
  }

  // 选择审讯对象
  return (
    <div className="interrogation-select">
      <h3>🔍 审讯</h3>
      <p className="interrogation-hint">选择一个嫌疑人进行审讯。提问会带来压力——压力过高时嫌疑人会拒绝回答。</p>
      {currentCase.characters.map(ch => (
        <div key={ch.id} className="interrogation-target">
          <div className="target-info">
            <span className="target-name">{ch.name}</span>
            <span className="target-occ">{ch.occupation}</span>
          </div>
          <button onClick={() => startInterrogation(ch.id)}>
            开始审讯 ➤
          </button>
        </div>
      ))}
    </div>
  );
};