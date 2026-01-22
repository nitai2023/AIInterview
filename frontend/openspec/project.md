# Project Context

## Purpose
**AI智能面试平台** - 基于大语言模型的智能化招聘面试系统，通过AI技术实现：
- 岗位驱动的面试题目智能生成
- 拟人化追问式AI面试
- 面试数据深度分析与报告生成

为企业提供高效、客观、可量化的初轮筛选解决方案，将传统数天甚至数周的初筛周期压缩至24-48小时。

## Tech Stack

### Frontend
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite 5
- **State Management**: Zustand
- **UI Library**: Ant Design
- **HTTP Client**: Axios
- **Real-time**: Socket.io-client
- **Media**: WebRTC (音视频通话)

### Backend
- **Framework**: NestJS + TypeScript
- **ORM**: Prisma
- **Database**: MySQL
- **Cache**: Redis
- **Authentication**: JWT + Passport
- **Real-time**: WebSocket (Socket.io)

### AI Services
- **LLM**: Google Gemini API / OpenAI GPT API
- **ASR**: Whisper API (语音转文字)

## Project Conventions

### Code Style
- 使用 TypeScript 严格模式
- 使用 ESLint + Prettier 进行代码格式化
- 组件使用 PascalCase 命名 (e.g., `InterviewRoom.tsx`)
- Hooks 使用 camelCase 并以 `use` 开头 (e.g., `useInterview.ts`)
- API 文件使用 camelCase (e.g., `interview.ts`)
- 类型导入使用 `import type` 语法
- 服务类使用 PascalCase + Service 后缀 (e.g., `InterviewService`)

### Architecture Patterns

#### Frontend
```
src/
├── api/              # API请求封装
├── components/       # 可复用组件
│   ├── common/       # 通用组件
│   ├── interview/    # 面试相关组件
│   └── report/       # 报告相关组件
├── hooks/            # 自定义Hooks
├── pages/            # 页面组件
│   ├── hr/           # HR管理页面
│   └── candidate/    # 候选人页面
├── store/            # Zustand状态管理
├── types/            # TypeScript类型定义
└── utils/            # 工具函数
```

#### Backend
```
src/
├── auth/             # 认证模块
├── user/             # 用户模块
├── position/         # 岗位模块
├── question/         # 题库模块
├── interview/        # 面试模块
├── report/           # 报告模块
├── ai/               # AI服务模块
├── websocket/        # WebSocket模块
├── prisma/           # 数据库服务
└── common/           # 公共模块
    ├── dto/          # 数据传输对象
    ├── guards/       # 守卫
    ├── decorators/   # 装饰器
    └── filters/      # 异常过滤器
```

### Testing Strategy
- 单元测试: Jest
- E2E测试: Jest + Supertest (Backend)
- 组件测试: React Testing Library (Frontend)
- API测试: Postman/Swagger

### Git Workflow
- 主分支: `main`
- 开发分支: `develop`
- 功能分支: `feature/功能名称`
- 修复分支: `fix/问题描述`
- Commit格式: `type(scope): description`
  - feat: 新功能
  - fix: 修复
  - docs: 文档
  - refactor: 重构
  - test: 测试

## Domain Context

### 核心业务流程
1. **HR创建岗位** → 输入JD → AI生成题库 → HR审核编辑
2. **HR邀请候选人** → 生成邀请链接 → 候选人收到通知
3. **候选人面试** → 进入面试间 → AI提问 → 回答 → AI追问 → 循环
4. **生成报告** → 语音转文字 → AI分析 → 生成评分与摘要
5. **HR决策** → 查看报告 → 对比候选人 → 筛选进入下一轮

### 用户角色
- **ADMIN**: 系统管理员
- **HR**: 招聘人员，管理岗位、题库、面试、查看报告
- **CANDIDATE**: 候选人，参与AI面试

### 面试状态流转
```
PENDING → IN_PROGRESS → COMPLETED
                     → CANCELLED
```

## Important Constraints

### 技术约束
- Node.js版本: 18.x+ (建议20.x)
- 前端端口: 5173
- 后端端口: 3000
- 需要MySQL数据库服务
- 需要Redis缓存服务 (可选)

### 业务约束
- LLM API调用需控制成本，设置合理限制
- 面试录像需考虑存储成本
- 语音识别可能存在准确率问题，需提供文字输入备选

### 安全约束
- 用户密码必须加密存储 (bcrypt)
- API需要JWT认证
- 敏感数据传输使用HTTPS
- 面试邀请码需要有时效性

## External Dependencies

### 数据库
- **MySQL**: localhost:3306 (业务数据)
- **Redis**: localhost:6379 (缓存/会话) [可选]

### AI服务
- **Google Gemini API**: 题目生成、面试对话、报告分析
- **OpenAI API**: 备选LLM服务
- **Whisper API**: 语音转文字

### 存储服务
- 对象存储 (音视频文件): 可选用OSS/COS/S3

### 环境配置
- 后端: `backend/.env`
- 前端: `frontend/.env`
