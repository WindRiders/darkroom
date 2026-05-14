# 🔍 暗室 (Darkroom)

> 每一次调查，都是一个不同的真相。线索在墙上散落，证词在耳边回响。拼凑它们 —— 或者被它们吞噬。

纯前端、程序化生成的 Roguelite 侦探解谜游戏。

---

## 玩法

- **程序化案件** — 12 种模板 × 22 个角色池 × 随机动机/线索链，每次重玩都是不同案件
- **证据板推理** — 拖拽线索卡片，SVG 连线标注矛盾/支持/因果，自行还原真相
- **审讯系统** — 5 名嫌疑人，对话树 + 压力值 + 风险等级，高风险成功解锁隐藏线索
- **技能树** — 5 系技能（观察/直觉/逻辑/记忆/审讯），各 3 级，直接影响线索解锁和推理效率
- **难度曲线** — 破案数 0→2→5→8→12 逐步解锁高阶模板，高难增加前置锁定和误导线索
- **存档/读档** — localStorage 持久化，自动存档 + 手动管理
- **案件档案** — 回顾全部历史案件：评分、线索覆盖率、真凶

## 技术栈

React 19 · TypeScript · Vite · Zustand · @dnd-kit · Web Audio API · SVG

纯前端，零后端依赖，可直接部署到静态服务器。

## 快速开始

```bash
git clone https://github.com/WindRiders/darkroom.git
cd darkroom
npm install
npm run dev        # 开发服务器 → http://localhost:5173
npm run build      # 生产构建 → dist/
npm run deploy     # 构建 + 准备 GitHub Pages 部署文件
```

## 部署到 GitHub Pages

```bash
bash deploy.sh
```

或手动：

```bash
GH_PAGES_BASE=/darkroom/ npm run build
cp dist/index.html dist/404.html    # SPA 回退
touch dist/.nojekyll
# 将 dist/ 推送到 gh-pages 分支
```

## 案件模板

| 模板 | 类型 | 核心反转 |
|------|------|----------|
| 密室 | 不在场证明 | 最不可能的人恰好是唯一有机会的 |
| 意外还是谋杀 | 袖手旁观 | 两人各做了一件"什么都没做"的事 |
| 替罪羊 | 双重陷害 | 栽赃者不是真凶，真凶利用了栽赃者 |
| 集体沉默 | 共谋 | 每人一小步，拼成完整罪行 |
| 空椅子 | 自杀表演 | 死者用死亡让所有人活在阴影里 |
| 毒杀 | 慢性投毒 | 毒药三天前下的，今天才发作 |
| 绑架 | 伪装动机 | 赎金只是幌子，人质认出了绑匪 |
| 失踪 | 身份替换 | 真正的死者早就死了，失踪者另有其人 |
| 局中局 | 嵌套陷阱 | 替罪羊确实有罪 — 但不是杀人罪 |
| 陈年旧案 | 沉冤得雪 | 真凶逍遥二十年，坐在旁听席上听别人被判刑 |
| 伪装自杀 | 情感操控 | 遗书是伪造的，但内容大部分是真的 |
| 连环死亡 | 勒索灭口 | 第二死者看到了，选择了勒索，然后死了 |

## 项目结构

```
src/
├── engine/           # 案件生成引擎
│   ├── types.ts      # 核心类型定义
│   ├── templates.ts  # 12 个案件模板
│   ├── characterPool.ts  # 角色/动机/关系词库
│   ├── generator.ts  # 程序化案件生成器
│   └── sound.ts      # Web Audio 音效引擎
├── store/            # 状态管理
│   ├── gameStore.ts  # Zustand 全局状态
│   └── saveLoad.ts   # 存档/案件历史
├── components/       # React UI 组件
│   ├── GameLoop.tsx        # 主路由控制器
│   ├── TitleScreen.tsx     # 标题画面
│   ├── EvidenceBoard.tsx   # 证据板（拖拽+SVG连线）
│   ├── SuspectPanel.tsx    # 嫌疑人面板
│   ├── InterrogationPanel.tsx  # 审讯系统
│   ├── SkillTree.tsx       # 技能树
│   ├── Accusation.tsx      # 指认界面
│   ├── Verdict.tsx         # 裁决结果
│   ├── CaseArchive.tsx     # 案件档案
│   ├── Tutorial.tsx        # 教学引导
│   ├── ClueFilterBar.tsx   # 线索筛选
│   └── ...
└── index.css         # 全局暗色主题
```

## License

MIT