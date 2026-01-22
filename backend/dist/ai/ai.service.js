"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let AiService = class AiService {
    configService;
    apiKey;
    baseUrl = 'https://api.deepseek.com/v1';
    constructor(configService) {
        this.configService = configService;
        this.apiKey = this.configService.get('DEEPSEEK_API_KEY') || '';
    }
    async chat(messages, temperature = 0.7) {
        if (!this.apiKey) {
            throw new Error('DeepSeek API Key 未配置');
        }
        const response = await fetch(`${this.baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.apiKey}`,
            },
            body: JSON.stringify({
                model: 'deepseek-chat',
                messages,
                temperature,
            }),
        });
        if (!response.ok) {
            const error = await response.text();
            throw new Error(`DeepSeek API 错误: ${error}`);
        }
        const data = await response.json();
        return data.choices[0]?.message?.content || '';
    }
    async generateQuestions(jd, count = 5) {
        const systemPrompt = `你是一位专业的面试官，擅长根据岗位描述生成高质量的面试题目。
请严格按照以下JSON格式返回题目数组，不要添加任何其他文字或解释：

[
  {
    "content": "题目内容",
    "type": "TECHNICAL|BEHAVIORAL|SITUATIONAL",
    "difficulty": 1-5的数字,
    "category": "分类名称"
  }
]

题目类型说明：
- TECHNICAL: 技术题，考察专业技能
- BEHAVIORAL: 行为题，考察过往经历
- SITUATIONAL: 情景题，考察问题处理能力

难度说明：1=简单, 2=较易, 3=中等, 4=较难, 5=困难

要求：
1. 题目要紧扣岗位描述中的技能要求
2. 题目类型要多样化
3. 难度分布合理
4. 每道题目要有明确的考察点`;
        const userPrompt = `请根据以下岗位信息生成 ${count} 道面试题：

${jd}

请严格返回JSON数组格式，不要有任何其他内容。`;
        try {
            const result = await this.chat([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt },
            ], 0.8);
            let jsonStr = result.trim();
            if (jsonStr.startsWith('```json')) {
                jsonStr = jsonStr.slice(7);
            }
            else if (jsonStr.startsWith('```')) {
                jsonStr = jsonStr.slice(3);
            }
            if (jsonStr.endsWith('```')) {
                jsonStr = jsonStr.slice(0, -3);
            }
            jsonStr = jsonStr.trim();
            const questions = JSON.parse(jsonStr);
            return questions.slice(0, count);
        }
        catch (error) {
            console.error('AI生成题目失败:', error);
            return this.getDefaultQuestions(count);
        }
    }
    getDefaultQuestions(count) {
        const defaultQuestions = [
            {
                content: '请介绍一下你过去的项目经验，以及你在其中担任的角色。',
                type: 'BEHAVIORAL',
                difficulty: 2,
                category: '经验背景',
            },
            {
                content: '请描述一个你解决过的技术难题，你是如何分析和解决的？',
                type: 'TECHNICAL',
                difficulty: 3,
                category: '问题解决',
            },
            {
                content: '如果团队成员对你的技术方案有不同意见，你会如何处理？',
                type: 'SITUATIONAL',
                difficulty: 3,
                category: '团队协作',
            },
            {
                content: '你如何保持技术学习和成长？请举例说明。',
                type: 'BEHAVIORAL',
                difficulty: 2,
                category: '学习能力',
            },
            {
                content: '请描述你理想中的工作环境和团队氛围。',
                type: 'BEHAVIORAL',
                difficulty: 1,
                category: '职业规划',
            },
        ];
        return defaultQuestions.slice(0, count);
    }
    async analyzeAnswer(question, answer, context) {
        const systemPrompt = `你是一位专业的面试官，负责评估候选人的回答并生成追问。
请以JSON格式返回，包含以下字段：
{
  "score": 0-100的百分制评分,
  "analysis": "简短的分析评价（2-3句话）",
  "followUp": "追问问题（如果需要深入了解）",
  "shouldFollowUp": true/false,
  "strengths": "回答的亮点",
  "improvements": "可以改进的地方"
}

评分标准（百分制）：
- 90-100分：回答非常出色，逻辑清晰，有深度，有具体案例支撑
- 80-89分：回答良好，内容完整，表达清晰
- 70-79分：回答合格，基本覆盖要点，但深度不够
- 60-69分：回答一般，有所遗漏或逻辑不够清晰
- 60分以下：回答较差，偏题或内容空洞`;
        const userPrompt = `面试问题：${question}

候选人回答：${answer}

${context ? `背景信息：${context}` : ''}

请评估这个回答并返回JSON格式的结果。`;
        try {
            const result = await this.chat([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt },
            ], 0.6);
            let jsonStr = result.trim();
            if (jsonStr.startsWith('```json')) {
                jsonStr = jsonStr.slice(7);
            }
            else if (jsonStr.startsWith('```')) {
                jsonStr = jsonStr.slice(3);
            }
            if (jsonStr.endsWith('```')) {
                jsonStr = jsonStr.slice(0, -3);
            }
            return JSON.parse(jsonStr.trim());
        }
        catch (error) {
            console.error('AI分析回答失败:', error);
            return {
                score: 70,
                analysis: '回答较为完整，展现了一定的专业能力。',
                followUp: '能否具体说明一下你在这个过程中遇到的最大挑战是什么？',
                shouldFollowUp: true,
                strengths: '态度积极',
                improvements: '可以增加更多具体案例',
            };
        }
    }
    async generateReport(interviewData) {
        const systemPrompt = `你是一位专业的HR，负责根据面试记录生成面试报告。
请以JSON格式返回，包含以下字段：
{
  "summary": "面试总结，3-5句话，概括候选人的整体表现",
  "scores": {
    "technical": 0-100（专业能力），
    "communication": 0-100（沟通表达），
    "logic": 0-100（逻辑思维），
    "teamwork": 0-100（团队协作），
    "potential": 0-100（发展潜力）
  },
  "recommendation": "录用建议（强烈推荐/推荐/待定/不推荐）",
  "overallScore": 0-100的总分,
  "highlights": ["亮点1", "亮点2"],
  "concerns": ["顾虑1", "顾虑2"],
  "suggestedLevel": "建议职级（如：初级/中级/高级）"
}

评分标准：
- 90-100分：优秀，强烈推荐录用
- 80-89分：良好，推荐录用
- 70-79分：合格，可以考虑
- 60-69分：一般，待定
- 60分以下：不推荐`;
        const answersText = interviewData.answers
            .map((a, i) => `问题${i + 1}：${a.question}\n回答：${a.answer}\n评分：${a.score}分`)
            .join('\n\n');
        const userPrompt = `岗位：${interviewData.position}

面试记录：
${answersText}

请生成详细的面试报告。`;
        try {
            const result = await this.chat([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt },
            ], 0.6);
            let jsonStr = result.trim();
            if (jsonStr.startsWith('```json')) {
                jsonStr = jsonStr.slice(7);
            }
            else if (jsonStr.startsWith('```')) {
                jsonStr = jsonStr.slice(3);
            }
            if (jsonStr.endsWith('```')) {
                jsonStr = jsonStr.slice(0, -3);
            }
            return JSON.parse(jsonStr.trim());
        }
        catch (error) {
            console.error('AI生成报告失败:', error);
            const avgScore = interviewData.answers.reduce((sum, a) => sum + a.score, 0) / interviewData.answers.length;
            let recommendation = '待定';
            if (avgScore >= 90)
                recommendation = '强烈推荐';
            else if (avgScore >= 80)
                recommendation = '推荐';
            else if (avgScore >= 70)
                recommendation = '待定';
            else
                recommendation = '不推荐';
            return {
                summary: `候选人在${interviewData.position}岗位面试中整体表现${avgScore >= 80 ? '良好' : '一般'}，综合评分${avgScore.toFixed(0)}分。`,
                scores: {
                    technical: 70,
                    communication: 70,
                    logic: 70,
                    teamwork: 70,
                    potential: 70,
                },
                recommendation,
                overallScore: Math.round(avgScore),
                highlights: ['态度积极'],
                concerns: ['需要进一步了解'],
                suggestedLevel: '待定',
            };
        }
    }
    async transcribe(audioUrl) {
        return {
            text: '这是语音转文字的模拟结果。',
            duration: 60,
        };
    }
    async interviewChat(params) {
        const { positionTitle, jd, currentQuestion, conversationHistory, candidateAnswer, maxFollowUps = 2, currentFollowUpCount = 0 } = params;
        const systemPrompt = `你是一位专业的${positionTitle}岗位面试官，正在进行AI面试。

岗位描述：
${jd}

面试规则：
1. 你需要评估候选人的回答，并决定是否需要追问
2. 追问应该基于候选人的回答进行深入挖掘
3. 追问最多进行 ${maxFollowUps} 轮，当前已追问 ${currentFollowUpCount} 轮
4. 如果回答完整清晰或已达到追问上限，则不再追问
5. 保持专业、友好的语气

请以JSON格式返回：
{
  "score": 0-100的百分制评分,
  "feedback": "对回答的简短评价（内部参考，不展示给候选人）",
  "shouldFollowUp": true/false（是否需要追问）,
  "followUpQuestion": "追问问题（如果需要追问）",
  "response": "说给候选人听的话（友好的反馈或过渡语，如'好的，我了解了'或直接问追问问题）"
}

评分标准：
- 90-100分：回答非常出色
- 80-89分：回答良好
- 70-79分：回答合格
- 60-69分：回答一般
- 60分以下：回答较差`;
        const messages = [
            { role: 'system', content: systemPrompt },
        ];
        messages.push({
            role: 'assistant',
            content: `当前问题：${currentQuestion}`,
        });
        for (const msg of conversationHistory) {
            messages.push({
                role: msg.role === 'interviewer' ? 'assistant' : 'user',
                content: msg.content,
            });
        }
        messages.push({
            role: 'user',
            content: candidateAnswer,
        });
        try {
            const result = await this.chat(messages, 0.7);
            let jsonStr = result.trim();
            if (jsonStr.startsWith('```json')) {
                jsonStr = jsonStr.slice(7);
            }
            else if (jsonStr.startsWith('```')) {
                jsonStr = jsonStr.slice(3);
            }
            if (jsonStr.endsWith('```')) {
                jsonStr = jsonStr.slice(0, -3);
            }
            const parsed = JSON.parse(jsonStr.trim());
            if (currentFollowUpCount >= maxFollowUps) {
                parsed.shouldFollowUp = false;
                parsed.response = parsed.response || '好的，感谢你的回答。';
            }
            return parsed;
        }
        catch (error) {
            console.error('AI面试对话失败:', error);
            return {
                score: 70,
                feedback: '回答较为完整',
                shouldFollowUp: false,
                followUpQuestion: null,
                response: '好的，我了解了，让我们继续下一个问题。',
            };
        }
    }
    async generateOpening(positionTitle, candidateName) {
        const systemPrompt = `你是一位专业友好的面试官，正在进行${positionTitle}岗位的AI面试。
请用简短自然的语气向候选人打招呼，介绍面试流程。不超过3句话。`;
        try {
            const result = await this.chat([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: `候选人姓名：${candidateName}，请生成开场白` },
            ], 0.8);
            return result.trim();
        }
        catch (error) {
            return `${candidateName}你好，欢迎参加${positionTitle}岗位的面试。我是AI面试官，接下来我会问你几个问题，请放松作答。`;
        }
    }
    async generateClosing(candidateName) {
        return `${candidateName}，感谢你参加本次面试！我们会尽快处理面试结果并通知你。祝你一切顺利！`;
    }
};
exports.AiService = AiService;
exports.AiService = AiService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], AiService);
//# sourceMappingURL=ai.service.js.map