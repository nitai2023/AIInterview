# AI智能面试平台 - 项目提案

## 1. 项目概述

### 1.1 项目名称
AI智能面试平台（AI Interview Platform）

### 1.2 项目定位
基于大语言模型的智能化招聘面试系统，通过AI技术实现面试题目智能生成、拟人化追问式面试、面试数据深度分析，为企业提供高效、客观、可量化的初轮筛选解决方案。

### 1.3 目标用户
- **HR用户**：企业招聘人员，负责创建面试任务、管理候选人、查看分析报告
- **候选人用户**：求职者，通过链接参与AI面试

---

## 2. 核心业务功能

### 2.1 岗位驱动的题目智创
**功能描述**：输入岗位职责（JD），系统调用大语言模型（LLM）智能生成多维度面试题库。

**功能模块**：
- JD解析引擎：提取岗位关键技能、职责要求
- 题目生成器：生成技术题、行为题、情景题
- 题库管理：支持题目编辑、分类、难度标记

**技术实现**：
```
用户输入JD → LLM解析关键词 → 生成题目草案 → HR审核/编辑 → 保存至题库
```

### 2.2 拟人化追问式面试
**功能描述**：候选人与AI面试官进行沉浸式对话，AI基于回答进行逻辑判断并展开多轮动态追问。

**功能模块**：
- AI面试官引擎：管理面试流程、生成追问
- 实时对话系统：支持文字/语音交互
- 上下文管理：维护面试对话历史
- 评分引擎：实时评估回答质量

**面试流程**：
```
开场介绍 → 主问题 → 候选人回答 → AI分析 → 追问(0-3轮) → 下一题 → 结束总结
```

### 2.3 面试数据深度解析
**功能描述**：自动将面试过程转为结构化数据，生成多维度分析报告。

**功能模块**：
- 语音转文字（ASR）
- 回答摘要生成
- 能力雷达图生成
- 高光时刻剪辑
- 综合评估报告

**输出内容**：
- 能力评分（技术能力、沟通能力、逻辑思维等）
- 回答摘要与关键词提取
- 精彩片段标记
- 完整面试记录
- 推荐/不推荐建议

---

## 3. 适用场景

| 场景 | 描述 |
|------|------|
| 大规模初筛 | 技术、销售、客服等标准化岗位的高效率初轮筛选 |
| 标准化评估 | 需要客观、统一标准评估候选人通用能力的场景 |
| 远程招聘 | 跨国或远程团队招聘，消除时区与地域障碍 |
| 校园招聘 | 短时间内处理大量应届生简历筛选 |

---

## 4. 系统架构

### 4.1 技术栈

#### 前端
| 技术 | 用途 |
|------|------|
| React 18 | UI框架 |
| TypeScript | 类型安全 |
| Vite | 构建工具 |
| Zustand | 状态管理 |
| Ant Design | UI组件库 |
| Axios | HTTP请求 |
| Socket.io-client | 实时通信 |
| WebRTC | 音视频通话 |

#### 后端
| 技术 | 用途 |
|------|------|
| Node.js | 运行时 |
| NestJS | 后端框架 |
| TypeScript | 类型安全 |
| Prisma | ORM |
| MySQL | 数据库 |
| JWT | 身份认证 |
| WebSocket | 实时通信 |
| Redis | 缓存/会话 |

#### AI服务
| 技术 | 用途 |
|------|------|
| Google Gemini API | 题目生成、面试对话、报告分析 |
| OpenAI GPT API | 备选LLM服务 |
| Whisper API | 语音转文字 |

### 4.2 系统架构图

```
┌─────────────────────────────────────────────────────────────────┐
│                         前端应用层                               │
├─────────────────────────────┬───────────────────────────────────┤
│     HR管理驾驶舱            │        候选人面试应用              │
│  - 岗位管理                 │     - AI面试间                    │
│  - 题库管理                 │     - 实时对话                    │
│  - 候选人管理               │     - 音视频交互                  │
│  - 数据分析看板             │                                   │
└─────────────────────────────┴───────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────┐
│                         API网关层                                │
│                    (认证、限流、路由)                            │
└─────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────┐
│                        后端服务层 (NestJS)                       │
├───────────┬───────────┬───────────┬───────────┬─────────────────┤
│  用户模块  │  岗位模块  │  面试模块  │  分析模块  │   AI服务模块    │
│  - 认证   │  - JD管理  │  - 会话   │  - 报告   │   - LLM调用    │
│  - 权限   │  - 题库    │  - 追问   │  - 评分   │   - ASR       │
└───────────┴───────────┴───────────┴───────────┴─────────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    ▼               ▼               ▼
              ┌──────────┐   ┌──────────┐   ┌──────────────┐
              │  MySQL   │   │  Redis   │   │  对象存储     │
              │ (业务数据) │   │ (缓存)   │   │ (音视频文件)  │
              └──────────┘   └──────────┘   └──────────────┘
```

---

## 5. 数据模型设计

### 5.1 核心实体

```prisma
// 用户表
model User {
  id          Int       @id @default(autoincrement())
  email       String    @unique
  username    String    @unique
  password    String
  role        UserRole  @default(CANDIDATE)
  avatar      String?
  company     String?   // HR所属公司
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  
  positions   Position[]    // HR创建的岗位
  interviews  Interview[]   // 候选人的面试记录
}

enum UserRole {
  ADMIN
  HR
  CANDIDATE
}

// 岗位表
model Position {
  id          Int       @id @default(autoincrement())
  title       String    // 岗位名称
  department  String?   // 部门
  jd          String    @db.Text  // 岗位描述
  skills      Json      // 技能要求 ["Java", "Spring"]
  status      PositionStatus @default(ACTIVE)
  createdBy   Int
  creator     User      @relation(fields: [createdBy], references: [id])
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  
  questions   Question[]
  interviews  Interview[]
}

enum PositionStatus {
  ACTIVE
  CLOSED
  DRAFT
}

// 题目表
model Question {
  id          Int       @id @default(autoincrement())
  positionId  Int
  position    Position  @relation(fields: [positionId], references: [id])
  content     String    @db.Text  // 题目内容
  type        QuestionType
  difficulty  Int       @default(3) // 1-5
  category    String    // 技术/行为/情景
  followUps   Json?     // 预设追问
  createdAt   DateTime  @default(now())
  
  answers     Answer[]
}

enum QuestionType {
  TECHNICAL   // 技术题
  BEHAVIORAL  // 行为题
  SITUATIONAL // 情景题
}

// 面试表
model Interview {
  id          Int       @id @default(autoincrement())
  positionId  Int
  position    Position  @relation(fields: [positionId], references: [id])
  candidateId Int
  candidate   User      @relation(fields: [candidateId], references: [id])
  status      InterviewStatus @default(PENDING)
  inviteCode  String    @unique  // 面试邀请码
  startTime   DateTime?
  endTime     DateTime?
  duration    Int?      // 面试时长(秒)
  videoUrl    String?   // 录像地址
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  
  answers     Answer[]
  report      Report?
}

enum InterviewStatus {
  PENDING     // 待面试
  IN_PROGRESS // 进行中
  COMPLETED   // 已完成
  CANCELLED   // 已取消
}

// 回答表
model Answer {
  id          Int       @id @default(autoincrement())
  interviewId Int
  interview   Interview @relation(fields: [interviewId], references: [id])
  questionId  Int
  question    Question  @relation(fields: [questionId], references: [id])
  content     String    @db.Text  // 回答内容(转写文本)
  audioUrl    String?   // 音频地址
  followUps   Json?     // 追问记录 [{q: "", a: ""}]
  score       Int?      // AI评分 1-10
  analysis    String?   @db.Text  // AI分析
  duration    Int?      // 回答时长(秒)
  createdAt   DateTime  @default(now())
}

// 报告表
model Report {
  id          Int       @id @default(autoincrement())
  interviewId Int       @unique
  interview   Interview @relation(fields: [interviewId], references: [id])
  summary     String    @db.Text  // 总体摘要
  scores      Json      // 各维度评分 {technical: 8, communication: 7, ...}
  radar       Json      // 雷达图数据
  highlights  Json?     // 高光时刻 [{time: 120, content: "..."}]
  recommendation String? // 推荐意见
  createdAt   DateTime  @default(now())
}
```

### 5.2 E-R图

```
┌──────────┐     1:N     ┌──────────┐     1:N     ┌──────────┐
│   User   │────────────▶│ Position │────────────▶│ Question │
│  (HR)    │             │          │             │          │
└──────────┘             └──────────┘             └──────────┘
     │                        │                        │
     │ 1:N                    │ 1:N                    │ 1:N
     ▼                        ▼                        ▼
┌──────────┐             ┌──────────┐             ┌──────────┐
│   User   │◀───────────▶│Interview │◀───────────▶│  Answer  │
│(Candidate)│     N:1     │          │     1:N     │          │
└──────────┘             └──────────┘             └──────────┘
                              │
                              │ 1:1
                              ▼
                         ┌──────────┐
                         │  Report  │
                         │          │
                         └──────────┘
```

---

## 6. API接口设计

### 6.1 认证模块
```
POST   /api/auth/register     # 用户注册
POST   /api/auth/login        # 用户登录
GET    /api/auth/profile      # 获取当前用户信息
```

### 6.2 岗位模块 (HR)
```
POST   /api/positions              # 创建岗位
GET    /api/positions              # 获取岗位列表
GET    /api/positions/:id          # 获取岗位详情
PUT    /api/positions/:id          # 更新岗位
DELETE /api/positions/:id          # 删除岗位
POST   /api/positions/:id/generate # AI生成题目
```

### 6.3 题库模块 (HR)
```
GET    /api/positions/:id/questions     # 获取岗位题目
POST   /api/positions/:id/questions     # 添加题目
PUT    /api/questions/:id               # 编辑题目
DELETE /api/questions/:id               # 删除题目
```

### 6.4 面试模块
```
POST   /api/interviews                  # 创建面试邀请 (HR)
GET    /api/interviews                  # 获取面试列表 (HR)
GET    /api/interviews/:id              # 获取面试详情
GET    /api/interviews/join/:code       # 候选人加入面试
POST   /api/interviews/:id/start        # 开始面试
POST   /api/interviews/:id/answer       # 提交回答
POST   /api/interviews/:id/end          # 结束面试
```

### 6.5 AI服务模块
```
POST   /api/ai/generate-questions       # 生成面试题目
POST   /api/ai/analyze-answer           # 分析回答并生成追问
POST   /api/ai/generate-report          # 生成面试报告
POST   /api/ai/transcribe               # 语音转文字
```

### 6.6 报告模块 (HR)
```
GET    /api/reports/:interviewId        # 获取面试报告
GET    /api/reports/:interviewId/pdf    # 导出PDF报告
```

---

## 7. 前端页面设计

### 7.1 HR管理驾驶舱

| 页面 | 路由 | 功能 |
|------|------|------|
| 仪表盘 | `/dashboard` | 数据概览、待处理任务 |
| 岗位管理 | `/positions` | 岗位CRUD、JD编辑 |
| 题库管理 | `/positions/:id/questions` | 题目管理、AI生成 |
| 候选人管理 | `/candidates` | 候选人列表、邀请面试 |
| 面试管理 | `/interviews` | 面试列表、状态跟踪 |
| 面试报告 | `/interviews/:id/report` | 查看分析报告 |
| 系统设置 | `/settings` | 账户、通知设置 |

### 7.2 候选人面试应用

| 页面 | 路由 | 功能 |
|------|------|------|
| 面试入口 | `/join/:code` | 输入邀请码、设备检测 |
| 面试准备 | `/interview/:id/prepare` | 须知确认、设备测试 |
| 面试进行 | `/interview/:id/room` | AI对话、音视频交互 |
| 面试完成 | `/interview/:id/complete` | 结束提示、反馈 |

---

## 8. 用户价值与成果

### 8.1 HR用户价值
- ✅ 轻松创建面试任务并分发给候选人
- ✅ 获取包含能力评分、回答摘要、精彩片段的深度分析报告
- ✅ 快速、精准筛选进入下一轮的候选人
- ✅ 工作模式从"执行者"转变为"决策者"

### 8.2 候选人用户价值
- ✅ 通过链接即可进入高度拟人化的AI面试间
- ✅ 完成流畅、智能的面试体验
- ✅ 获得公平、高效的求职体验
- ✅ 不受时区、地域限制

### 8.3 效率提升
| 指标 | 传统方式 | AI面试平台 |
|------|----------|------------|
| 初筛周期 | 数天~数周 | 24-48小时 |
| HR时间投入 | 每人30-60分钟 | 每人5-10分钟(看报告) |
| 评估标准 | 主观印象 | 客观数据 |
| 面试记录 | 难以回溯 | 可回溯、可对比、可分享 |

---

## 9. 项目产出物

### 9.1 文档产出
- [ ] 项目设计文档
- [ ] 数据库E-R图
- [ ] API接口文档 (Swagger)
- [ ] 系统测试报告
- [ ] 毕业论文

### 9.2 数据产出
- 用户数据
- 岗位画像数据
- 面试过程音视频与文本数据
- AI分析生成的结构化评估数据

### 9.3 系统产出
- **前端**：HR管理驾驶舱 + 候选人面试应用
- **后端**：核心业务API服务

---

## 10. 开发计划

### Phase 1: 基础架构 (Week 1-2)
- [x] 项目初始化
- [x] 用户认证模块
- [x] WebSocket基础架构
- [ ] 数据库模型完善

### Phase 2: 核心功能 (Week 3-5)
- [ ] 岗位管理模块
- [ ] 题库管理模块
- [ ] AI题目生成集成
- [ ] 面试邀请系统

### Phase 3: 面试系统 (Week 6-8)
- [ ] AI面试对话引擎
- [ ] 实时追问逻辑
- [ ] 音视频集成
- [ ] 语音转文字

### Phase 4: 分析报告 (Week 9-10)
- [ ] 面试数据分析
- [ ] 报告生成
- [ ] 能力雷达图
- [ ] 高光时刻提取

### Phase 5: 优化完善 (Week 11-12)
- [ ] UI/UX优化
- [ ] 性能优化
- [ ] 测试与修复
- [ ] 文档完善

---

## 11. 风险与挑战

| 风险 | 影响 | 应对措施 |
|------|------|----------|
| LLM API调用成本 | 高 | 设置调用限制、缓存常见问题 |
| 语音识别准确率 | 中 | 提供文字输入备选方案 |
| 实时通信稳定性 | 高 | WebSocket重连机制、降级方案 |
| AI回答质量不稳定 | 中 | Prompt优化、人工审核机制 |
