# AI智能面试平台

基于大语言模型的智能化招聘面试系统，通过AI技术实现岗位驱动的面试题目智能生成、拟人化追问式AI面试、面试数据深度分析与报告生成。

## 技术栈

| 端 | 技术 |
|---|------|
| 前端 | React 19 + TypeScript + Vite + Ant Design + Zustand |
| 后端 | NestJS + Prisma + SQLite + JWT |
| AI | Ollama 本地大模型 |
| 实时通信 | Socket.io + WebSocket |

## 功能模块

- **用户认证** - 注册/登录、JWT验证、HR/候选人双角色切换
- **岗位管理** - 创建/编辑/删除岗位、JD管理、技能标签
- **题库管理** - AI根据JD智能生成面试题、审核编辑、分类难度标记
- **面试管理** - 创建面试、邀请链接、状态跟踪、岗位/评分筛选
- **AI面试** - WebSocket实时对话、智能追问、语音输入、视频录制
- **面试报告** - AI评分分析、五维雷达图、亮点总结、录用建议
- **数据统计** - 面试趋势、评分分布、岗位统计、能力维度分析

## 项目进度

### 已完成 ✅
- [x] 前端框架搭建（React + Vite + Ant Design）
- [x] 后端框架搭建（NestJS + Prisma + SQLite）
- [x] 用户认证模块（注册/登录/JWT/角色切换）
- [x] 岗位管理模块（CRUD/状态管理）
- [x] 题库管理模块（AI生成/审核/编辑）
- [x] 面试管理模块（创建/邀请/筛选）
- [x] AI面试核心功能（WebSocket实时对话/追问/语音）
- [x] 面试报告生成（AI评分/雷达图/PDF打印）
- [x] 数据统计看板（趋势图/分布图/概览）

## 项目结构

```
AIInterview/
├── frontend/          # 前端项目 (React + Vite)
│   ├── src/
│   │   ├── api/       # API接口封装
│   │   ├── pages/     # 页面组件
│   │   ├── components/# 通用组件
│   │   ├── store/     # 状态管理
│   │   └── router/    # 路由配置
│   └── package.json
├── backend/           # 后端项目 (NestJS)
│   ├── src/
│   │   ├── auth/      # 认证模块
│   │   ├── user/      # 用户模块
│   │   ├── position/  # 岗位模块
│   │   ├── question/  # 题库模块
│   │   ├── interview/ # 面试模块
│   │   ├── ai/        # AI服务
│   │   ├── report/    # 报告模块
│   │   ├── statistics/# 统计模块
│   │   └── websocket/ # WebSocket
│   ├── prisma/        # 数据库模型
│   └── package.json
├── docs/              # 详细文档
│   ├── 01-用户认证.md
│   ├── 02-岗位管理.md
│   ├── 03-题库管理.md
│   ├── 04-面试管理.md
│   ├── 05-AI面试.md
│   ├── 06-面试报告.md
│   └── 07-数据统计.md
└── readme.md          # 项目总览
```

## 快速开始

```bash
# 启动后端
cd backend
npm install
npx prisma migrate dev
npm run start:dev

# 启动前端
cd frontend
npm install
npm run dev

# 启动 Ollama (需提前安装)
ollama run qwen2.5:7b
```

- 前端：http://localhost:5173
- 后端：http://localhost:3000
- Ollama：http://localhost:11434

## 环境要求

- Node.js >= 18
- npm >= 9
- Ollama（本地大模型服务）

## 相关文档

详细设计文档请查看 [docs/](./docs/) 目录。
