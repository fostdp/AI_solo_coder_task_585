## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["React 18 组件"]
        B["拖拽交互逻辑"]
        C["游戏状态管理"]
        D["UI动画效果"]
    end
    
    subgraph "数据层"
        E["LocalStorage 排行榜"]
        F["系统图片资源"]
        G["用户上传图片缓存"]
    end
    
    subgraph "工具层"
        H["图片切割工具"]
        I["计分算法"]
        J["计时器"]
    end
    
    A --> B
    A --> C
    A --> D
    C --> E
    C --> F
    C --> G
    B --> H
    C --> I
    C --> J
```

## 2. 技术选型

- **前端框架**: React@18 + TypeScript
- **构建工具**: Vite@5
- **样式方案**: TailwindCSS@3 + CSS Modules
- **状态管理**: React Hooks (useState/useContext)
- **拖拽实现**: 原生HTML5 Drag & Drop API + 触摸兼容
- **数据存储**: LocalStorage (排行榜) + URL.createObjectURL (临时图片)
- **后端**: 无后端（纯前端实现，数据存储在本地）

## 3. 路由定义

| 路由 | 页面组件 | 功能描述 |
|------|----------|----------|
| / | HomePage | 首页 - 图片选择、难度选择、开始游戏 |
| /game | GamePage | 游戏页 - 拼图网格、拖拽交互、状态栏 |
| /complete | CompletePage | 完成页 - 成绩展示、排行榜、保存成绩 |

## 4. 核心组件结构

```
src/
├── components/
│   ├── Home/
│   │   ├── ImageGallery.tsx      # 系统图片画廊
│   │   ├── ImageUploader.tsx     # 图片上传组件
│   │   └── DifficultySelector.tsx # 难度选择器
│   ├── Game/
│   │   ├── PuzzleGrid.tsx        # 拼图网格
│   │   ├── PuzzlePiece.tsx       # 拼图碎片
│   │   └── StatusBar.tsx         # 状态栏
│   └── Common/
│       ├── Button.tsx            # 通用按钮
│       └── Modal.tsx             # 通用弹窗
├── hooks/
│   ├── useGameTimer.ts           # 计时器Hook
│   ├── usePuzzleLogic.ts         # 拼图逻辑Hook
│   └── useDragDrop.ts            # 拖拽Hook
├── utils/
│   ├── imageProcessor.ts         # 图片处理工具
│   ├── scoreCalculator.ts        # 计分算法
│   └── storage.ts                # 本地存储工具
├── types/
│   └── index.ts                  # 类型定义
└── pages/
    ├── HomePage.tsx
    ├── GamePage.tsx
    └── CompletePage.tsx
```

## 5. 核心类型定义

```typescript
// 游戏配置
interface GameConfig {
  image: string;           // 图片URL或base64
  difficulty: Difficulty;  // 难度级别
  gridSize: number;        // 网格大小 (3,4,5,6)
}

// 难度级别
type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

// 拼图碎片
interface PuzzlePiece {
  id: number;              // 原始位置ID
  currentPosition: number; // 当前位置
  imageUrl: string;        // 切割后的图片片段
  isCorrect: boolean;      // 是否在正确位置
}

// 游戏状态
interface GameState {
  pieces: PuzzlePiece[];
  moves: number;
  timeElapsed: number;
  score: number;
  isComplete: boolean;
  isPreviewMode: boolean;
}

// 排行榜记录
interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  time: number;
  moves: number;
  difficulty: Difficulty;
  timestamp: number;
}
```

## 6. 数据模型

### 6.1 数据结构

```mermaid
erDiagram
    LEADERBOARD_ENTRY {
        string id PK
        string playerName
        number score
        number time
        number moves
        string difficulty
        number timestamp
    }
    
    GAME_CONFIG {
        string image
        string difficulty
        number gridSize
    }
    
    PUZZLE_PIECE {
        number id PK
        number currentPosition
        string imageUrl
        boolean isCorrect
    }
```

### 6.2 本地存储结构

```javascript
// localStorage key: 'puzzle_leaderboard'
// 数据格式 (JSON数组):
[
  {
    "id": "uuid-1",
    "playerName": "玩家A",
    "score": 9500,
    "time": 120,
    "moves": 45,
    "difficulty": "hard",
    "timestamp": 1716028800000
  }
]
```

## 7. 核心算法

### 7.1 图片切割算法
```typescript
function splitImage(image: HTMLImageElement, gridSize: number): string[] {
  const pieceWidth = image.width / gridSize;
  const pieceHeight = image.height / gridSize;
  const pieces: string[] = [];
  
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const canvas = document.createElement('canvas');
      canvas.width = pieceWidth;
      canvas.height = pieceHeight;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(
        image,
        col * pieceWidth, row * pieceHeight,
        pieceWidth, pieceHeight,
        0, 0, pieceWidth, pieceHeight
      );
      pieces.push(canvas.toDataURL());
    }
  }
  return pieces;
}
```

### 7.2 计分算法
```typescript
function calculateScore(
  time: number, 
  moves: number, 
  gridSize: number
): number {
  const baseScore = gridSize * gridSize * 100;
  const timeBonus = Math.max(0, (300 - time) * 10);
  const movesPenalty = Math.max(0, (moves - gridSize * gridSize) * 5);
  return Math.max(0, baseScore + timeBonus - movesPenalty);
}
```
