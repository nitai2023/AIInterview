# AI智能面试平台

基于大语言模型的智能化招聘面试系统，通过AI技术实现岗位驱动的面试题目智能生成、拟人化追问式AI面试、面试数据深度分析与报告生成。

## 技术栈

| 端 | 技术 |
|---|------|
| 前端 | React 19 + TypeScript + Vite + Ant Design + Zustand |
| 后端 | NestJS + Prisma + SQLite + JWT |
| AI | Ollama (本地) / Spring Boot AI |
| 实时通信 | Socket.io + WebSocket |

## 功能模块

- **用户认证** - 注册/登录、JWT验证、角色权限（HR/CANDIDATE）
- **岗位管理** - 创建/编辑/删除岗位、输入JD
- **题库管理** - AI生成面试题、审核编辑、分类难度标记
- **面试管理** - 创建面试、邀请链接、状态跟踪
- **AI面试** - 智能提问、追问、实时对话记录
- **面试报告** - AI分析、多维度评分、摘要建议、PDF导出
- **数据统计** - 候选人对比、面试数据看板

## 项目进度

### 已完成 ✅
- [x] 前端框架搭建（React + Vite + Ant Design）
- [x] 后端框架搭建（NestJS + Prisma + SQLite）
- [x] 用户认证模块（注册/登录/JWT）
- [x] Ollama 本地大模型 API 调用测试
- [x] 数据库模型设计

### 进行中 🔄
- [ ] 岗位管理模块
- [ ] 题库管理模块
- [ ] Spring Boot AI 对接

### 待开发 📋
- [ ] 面试管理模块
- [ ] AI 面试核心功能
- [ ] 面试报告生成
- [ ] 数据统计看板
- [ ] 前端页面完善

## 项目结构

```
毕设/
├── frontend/          # 前端项目
├── backend/           # 后端项目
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
```

- 前端：http://localhost:5173
- 后端：http://localhost:3000

## 相关文档

详细设计文档请查看 [docs/](./docs/) 目录。
