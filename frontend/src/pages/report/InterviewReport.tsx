import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Row,
  Col,
  Tag,
  Button,
  Spin,
  message,
  Typography,
  Empty,
  Progress,
  Descriptions,
  Collapse,
  Space,
  Statistic,
} from 'antd';
import {
  ArrowLeftOutlined,
  UserOutlined,
  TrophyOutlined,
  CheckCircleOutlined,
  FileTextOutlined,
  ClockCircleOutlined,
  StarOutlined,
  PrinterOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { reportApi } from '../../api/report';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;

interface ReportScores {
  technical: number;
  communication: number;
  logic: number;
  teamwork: number;
  potential: number;
}

interface ReportData {
  id: number;
  interviewId: number;
  summary?: string;
  scores?: string;
  radar?: string;
  highlights?: string;
  recommendation?: string;
  overallScore?: number;
  createdAt: string;
  interview: {
    id: number;
    status: string;
    startTime?: string;
    endTime?: string;
    duration?: number;
    candidateName?: string;
    candidateEmail?: string;
    candidatePhone?: string;
    position: {
      id: number;
      title: string;
      department?: string;
    };
    candidate?: {
      id: number;
      username: string;
      email: string;
    };
    answers: Array<{
      id: number;
      content?: string;
      score?: number;
      analysis?: string;
      audioUrl?: string;
      question: {
        id: number;
        content: string;
        type: string;
      };
    }>;
  };
}

// 评分维度中英文映射
const scoreDimensionMap: Record<string, string> = {
  technical: '专业能力',
  communication: '沟通表达',
  logic: '逻辑思维',
  teamwork: '团队协作',
  potential: '发展潜力',
};

// 评分维度顺序
const dimensionOrder = ['technical', 'communication', 'logic', 'teamwork', 'potential'];

// 推荐等级配色
const recommendationColorMap: Record<string, string> = {
  强烈推荐: 'green',
  推荐: 'blue',
  待定: 'orange',
  不推荐: 'red',
};

// 获取评分等级
const getScoreLevel = (score: number) => {
  if (score >= 90) return { text: '优秀', color: '#52c41a' };
  if (score >= 80) return { text: '良好', color: '#1890ff' };
  if (score >= 70) return { text: '合格', color: '#faad14' };
  if (score >= 60) return { text: '一般', color: '#fa8c16' };
  return { text: '较差', color: '#f5222d' };
};

// 获取完整的媒体 URL
const getMediaUrl = (path: string | undefined) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  const baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3000';
  return `${baseUrl}${path}`;
};

// 简易 SVG 雷达图组件
const RadarChart = ({ data }: { data: Array<{ dimension: string; score: number }> }) => {
  const size = 280;
  const center = size / 2;
  const maxRadius = 100;
  const levels = 5;
  
  // 计算多边形顶点
  const getPoint = (index: number, radius: number) => {
    const angle = (Math.PI * 2 * index) / data.length - Math.PI / 2;
    return {
      x: center + radius * Math.cos(angle),
      y: center + radius * Math.sin(angle),
    };
  };

  // 生成背景网格
  const gridLevels = Array.from({ length: levels }, (_, i) => {
    const radius = (maxRadius / levels) * (i + 1);
    const points = data.map((_, index) => {
      const point = getPoint(index, radius);
      return `${point.x},${point.y}`;
    });
    return points.join(' ');
  });

  // 生成数据多边形
  const dataPoints = data.map((item, index) => {
    const radius = (item.score / 100) * maxRadius;
    const point = getPoint(index, radius);
    return `${point.x},${point.y}`;
  });

  // 生成轴线
  const axisLines = data.map((_, index) => {
    const endPoint = getPoint(index, maxRadius);
    return { x1: center, y1: center, x2: endPoint.x, y2: endPoint.y };
  });

  // 生成标签位置
  const labels = data.map((item, index) => {
    const labelRadius = maxRadius + 25;
    const point = getPoint(index, labelRadius);
    return { ...point, text: item.dimension, score: item.score };
  });

  return (
    <svg width={size} height={size} style={{ display: 'block', margin: '0 auto' }}>
      {/* 背景网格 */}
      {gridLevels.map((points, index) => (
        <polygon
          key={index}
          points={points}
          fill="none"
          stroke="#e8e8e8"
          strokeWidth="1"
        />
      ))}
      
      {/* 轴线 */}
      {axisLines.map((line, index) => (
        <line
          key={index}
          x1={line.x1}
          y1={line.y1}
          x2={line.x2}
          y2={line.y2}
          stroke="#e8e8e8"
          strokeWidth="1"
        />
      ))}
      
      {/* 数据区域 */}
      <polygon
        points={dataPoints.join(' ')}
        fill="rgba(24, 144, 255, 0.3)"
        stroke="#1890ff"
        strokeWidth="2"
      />
      
      {/* 数据点 */}
      {data.map((item, index) => {
        const radius = (item.score / 100) * maxRadius;
        const point = getPoint(index, radius);
        return (
          <circle
            key={index}
            cx={point.x}
            cy={point.y}
            r="4"
            fill="#1890ff"
          />
        );
      })}
      
      {/* 标签 */}
      {labels.map((label, index) => (
        <text
          key={index}
          x={label.x}
          y={label.y}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="12"
          fill="#666"
        >
          {label.text}
        </text>
      ))}
    </svg>
  );
};

const InterviewReport = () => {
  const { interviewId } = useParams<{ interviewId: string }>();
  const navigate = useNavigate();
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const fetchReport = async () => {
    if (!interviewId) return;
    try {
      const data = await reportApi.getByInterview(parseInt(interviewId)) as unknown as ReportData;
      setReport(data);
    } catch (error: unknown) {
      const err = error as { response?: { status: number }; message?: string };
      if (err.response?.status === 404) {
        setReport(null);
      } else {
        message.error(err.message || '获取报告失败');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [interviewId]);

  const handleGenerateReport = async () => {
    if (!interviewId) return;
    setGenerating(true);
    try {
      await reportApi.generate(parseInt(interviewId));
      message.success('报告生成成功');
      await fetchReport();
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err.message || '生成报告失败');
    } finally {
      setGenerating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // 解析评分数据
  const parsedScores = useMemo<ReportScores | null>(() => {
    if (!report?.scores) return null;
    try {
      return typeof report.scores === 'string' ? JSON.parse(report.scores) : report.scores;
    } catch {
      return null;
    }
  }, [report?.scores]);

  // 解析亮点数据
  const parsedHighlights = useMemo<string[]>(() => {
    if (!report?.highlights) return [];
    try {
      const data = typeof report.highlights === 'string' ? JSON.parse(report.highlights) : report.highlights;
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }, [report?.highlights]);

  // 雷达图数据
  const radarData = useMemo(() => {
    if (!parsedScores) return [];
    return dimensionOrder.map((key) => ({
      dimension: scoreDimensionMap[key] || key,
      score: parsedScores[key as keyof ReportScores] || 0,
    }));
  }, [parsedScores]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!report) {
    return (
      <div>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate(-1)}
          style={{ marginBottom: 16 }}
        >
          返回
        </Button>
        <Card>
          <Empty
            description="暂无面试报告"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          >
            <Button
              type="primary"
              loading={generating}
              onClick={handleGenerateReport}
            >
              {generating ? '正在生成...' : '生成面试报告'}
            </Button>
          </Empty>
        </Card>
      </div>
    );
  }

  const { interview } = report;
  const candidateInfo = interview.candidate || {
    username: interview.candidateName || '未知',
    email: interview.candidateEmail || '-',
  };

  const scoreLevel = getScoreLevel(report.overallScore || 0);

  return (
    <div className="interview-report">
      {/* 操作栏 */}
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }} className="no-print">
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate(-1)}
        >
          返回
        </Button>
        <Space>
          <Button
            icon={<ReloadOutlined />}
            onClick={handleGenerateReport}
            loading={generating}
          >
            重新生成
          </Button>
          <Button
            type="primary"
            icon={<PrinterOutlined />}
            onClick={handlePrint}
          >
            打印报告
          </Button>
        </Space>
      </div>

      {/* 报告头部 */}
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={24} align="middle">
          <Col span={16}>
            <Title level={3} style={{ marginBottom: 8 }}>
              <FileTextOutlined style={{ marginRight: 8 }} />
              面试评估报告
            </Title>
            <Space size="large">
              <Text type="secondary">
                <UserOutlined /> {candidateInfo.username}
              </Text>
              <Text type="secondary">{interview.position.title}</Text>
              {interview.position.department && (
                <Text type="secondary">{interview.position.department}</Text>
              )}
              <Text type="secondary">
                <ClockCircleOutlined /> {dayjs(report.createdAt).format('YYYY-MM-DD HH:mm')}
              </Text>
            </Space>
          </Col>
          <Col span={8} style={{ textAlign: 'right' }}>
            <Statistic
              title="综合评分"
              value={report.overallScore || 0}
              suffix="分"
              valueStyle={{ color: scoreLevel.color, fontSize: 36 }}
              prefix={<TrophyOutlined />}
            />
            <Tag color={scoreLevel.color} style={{ marginTop: 8 }}>
              {scoreLevel.text}
            </Tag>
          </Col>
        </Row>
      </Card>

      <Row gutter={16}>
        {/* 左侧：评分概览 */}
        <Col span={12}>
          {/* 录用建议 */}
          <Card
            title={<><StarOutlined /> 录用建议</>}
            style={{ marginBottom: 16 }}
          >
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <Tag
                color={recommendationColorMap[report.recommendation || ''] || 'default'}
                style={{ fontSize: 20, padding: '8px 24px' }}
              >
                {report.recommendation || '待评估'}
              </Tag>
            </div>
          </Card>

          {/* 能力雷达图 */}
          <Card
            title="能力雷达图"
            style={{ marginBottom: 16 }}
          >
            {radarData.length > 0 ? (
              <RadarChart data={radarData} />
            ) : (
              <Empty description="暂无评分数据" />
            )}
          </Card>

          {/* 各维度评分详情 */}
          <Card title="评分详情" style={{ marginBottom: 16 }}>
            {parsedScores ? (
              <div>
                {dimensionOrder.map((key) => {
                  const value = parsedScores[key as keyof ReportScores] || 0;
                  const level = getScoreLevel(value);
                  return (
                    <div key={key} style={{ marginBottom: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <Text>{scoreDimensionMap[key] || key}</Text>
                        <Text style={{ color: level.color }}>{value}分 ({level.text})</Text>
                      </div>
                      <Progress
                        percent={value}
                        strokeColor={level.color}
                        showInfo={false}
                      />
                    </div>
                  );
                })}
              </div>
            ) : (
              <Empty description="暂无评分数据" />
            )}
          </Card>
        </Col>

        {/* 右侧：总结和亮点 */}
        <Col span={12}>
          {/* 面试总结 */}
          <Card
            title={<><FileTextOutlined /> 面试总结</>}
            style={{ marginBottom: 16 }}
          >
            <Paragraph style={{ whiteSpace: 'pre-wrap', fontSize: 14, lineHeight: 1.8 }}>
              {report.summary || '暂无总结'}
            </Paragraph>
          </Card>

          {/* 亮点 */}
          {parsedHighlights.length > 0 && (
            <Card
              title={<><CheckCircleOutlined style={{ color: '#52c41a' }} /> 亮点</>}
              style={{ marginBottom: 16 }}
            >
              <ul style={{ paddingLeft: 20, margin: 0 }}>
                {parsedHighlights.map((item, index) => (
                  <li key={index} style={{ marginBottom: 8 }}>
                    <Text>{item}</Text>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {/* 面试信息 */}
          <Card title="面试信息" style={{ marginBottom: 16 }}>
            <Descriptions column={1} size="small">
              <Descriptions.Item label="候选人">{candidateInfo.username}</Descriptions.Item>
              <Descriptions.Item label="邮箱">{candidateInfo.email}</Descriptions.Item>
              {interview.candidatePhone && (
                <Descriptions.Item label="手机">{interview.candidatePhone}</Descriptions.Item>
              )}
              <Descriptions.Item label="应聘岗位">{interview.position.title}</Descriptions.Item>
              {interview.position.department && (
                <Descriptions.Item label="部门">{interview.position.department}</Descriptions.Item>
              )}
              <Descriptions.Item label="面试时间">
                {interview.startTime ? dayjs(interview.startTime).format('YYYY-MM-DD HH:mm') : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="面试时长">
                {interview.duration
                  ? `${Math.floor(interview.duration / 60)}分${interview.duration % 60}秒`
                  : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="答题数量">
                {interview.answers?.length || 0} 题
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>

      {/* 答题详情 */}
      <Card title="答题详情" style={{ marginTop: 16 }}>
        {interview.answers && interview.answers.length > 0 ? (
          <Collapse
            accordion
            items={interview.answers.map((answer, index) => {
              const answerScoreLevel = getScoreLevel(answer.score || 0);
              return {
                key: answer.id,
                label: (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <span>
                      <Text strong>问题 {index + 1}：</Text>
                      <Text>{answer.question.content.substring(0, 50)}{answer.question.content.length > 50 ? '...' : ''}</Text>
                    </span>
                    {answer.score !== undefined && answer.score !== null && (
                      <Tag color={answerScoreLevel.color}>{answer.score}分</Tag>
                    )}
                  </div>
                ),
                children: (
                  <div>
                    <div style={{ marginBottom: 16 }}>
                      <Text strong>完整问题：</Text>
                      <Paragraph style={{ marginTop: 8, padding: 12, background: '#f0f5ff', borderRadius: 4 }}>
                        {answer.question.content}
                      </Paragraph>
                    </div>

                    <div style={{ marginBottom: 16 }}>
                      <Text strong>候选人回答：</Text>
                      <Paragraph style={{ marginTop: 8, padding: 12, background: '#f5f5f5', borderRadius: 4 }}>
                        {answer.content || '未作答'}
                      </Paragraph>
                      {answer.audioUrl && (
                        <div style={{ marginTop: 8 }}>
                          <audio src={getMediaUrl(answer.audioUrl)} controls style={{ width: '100%', height: 40 }} />
                        </div>
                      )}
                    </div>

                    {answer.analysis && (
                      <div style={{ marginBottom: 16 }}>
                        <Text strong>AI分析：</Text>
                        <Paragraph
                          style={{
                            marginTop: 8,
                            padding: 12,
                            background: '#fffbe6',
                            borderRadius: 4,
                            whiteSpace: 'pre-wrap',
                          }}
                        >
                          {answer.analysis}
                        </Paragraph>
                      </div>
                    )}

                    {answer.score !== undefined && answer.score !== null && (
                      <div>
                        <Text strong>评分：</Text>
                        <Progress
                          percent={answer.score}
                          strokeColor={answerScoreLevel.color}
                          format={() => `${answer.score}分 (${answerScoreLevel.text})`}
                          style={{ marginTop: 8 }}
                        />
                      </div>
                    )}
                  </div>
                ),
              };
            })}
          />
        ) : (
          <Empty description="暂无答题记录" />
        )}
      </Card>

      {/* 打印样式 */}
      <style>{`
        @media print {
          .no-print {
            display: none !important;
          }
          .ant-card {
            break-inside: avoid;
          }
        }
      `}</style>
    </div>
  );
};

export default InterviewReport;
