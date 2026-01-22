import { useState, useEffect, useMemo } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Table,
  Tag,
  Spin,
  message,
  Progress,
  Typography,
  Empty,
  Space,
} from 'antd';
import {
  UserOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  RiseOutlined,
  TeamOutlined,
  TrophyOutlined,
  AppstoreOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import {
  statisticsApi,
  type FullStatistics,
  type PositionStat,
  type RecentInterview,
} from '../../api/statistics';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

// 维度中文映射
const dimensionNameMap: Record<string, string> = {
  technical: '专业能力',
  communication: '沟通表达',
  logic: '逻辑思维',
  teamwork: '团队协作',
  potential: '发展潜力',
};

// 状态映射
const statusMap: Record<string, { color: string; text: string }> = {
  PENDING: { color: 'default', text: '待面试' },
  IN_PROGRESS: { color: 'processing', text: '进行中' },
  COMPLETED: { color: 'success', text: '已完成' },
  CANCELLED: { color: 'error', text: '已取消' },
};

// 获取评分颜色
const getScoreColor = (score: number) => {
  if (score >= 90) return '#52c41a';
  if (score >= 80) return '#1890ff';
  if (score >= 70) return '#faad14';
  if (score >= 60) return '#fa8c16';
  return '#f5222d';
};

// SVG 雷达图组件
const RadarChart = ({ data }: { data: Array<{ name: string; value: number }> }) => {
  const size = 240;
  const center = size / 2;
  const maxRadius = 80;
  const levels = 5;

  const getPoint = (index: number, radius: number) => {
    const angle = (Math.PI * 2 * index) / data.length - Math.PI / 2;
    return {
      x: center + radius * Math.cos(angle),
      y: center + radius * Math.sin(angle),
    };
  };

  const gridLevels = Array.from({ length: levels }, (_, i) => {
    const radius = (maxRadius / levels) * (i + 1);
    return data.map((_, index) => {
      const point = getPoint(index, radius);
      return `${point.x},${point.y}`;
    }).join(' ');
  });

  const dataPoints = data.map((item, index) => {
    const radius = (item.value / 100) * maxRadius;
    const point = getPoint(index, radius);
    return `${point.x},${point.y}`;
  });

  const labels = data.map((item, index) => {
    const labelRadius = maxRadius + 25;
    const point = getPoint(index, labelRadius);
    return { ...point, text: item.name, value: item.value };
  });

  return (
    <svg width={size} height={size} style={{ display: 'block', margin: '0 auto' }}>
      {gridLevels.map((points, index) => (
        <polygon key={index} points={points} fill="none" stroke="#e8e8e8" strokeWidth="1" />
      ))}
      {data.map((_, index) => {
        const endPoint = getPoint(index, maxRadius);
        return <line key={index} x1={center} y1={center} x2={endPoint.x} y2={endPoint.y} stroke="#e8e8e8" strokeWidth="1" />;
      })}
      <polygon points={dataPoints.join(' ')} fill="rgba(24, 144, 255, 0.3)" stroke="#1890ff" strokeWidth="2" />
      {data.map((item, index) => {
        const radius = (item.value / 100) * maxRadius;
        const point = getPoint(index, radius);
        return <circle key={index} cx={point.x} cy={point.y} r="4" fill="#1890ff" />;
      })}
      {labels.map((label, index) => (
        <text key={index} x={label.x} y={label.y} textAnchor="middle" dominantBaseline="middle" fontSize="11" fill="#666">
          {label.text}
        </text>
      ))}
    </svg>
  );
};

// 简易柱状图组件
const BarChart = ({ data, colors }: { data: Array<{ name: string; value: number }>; colors: string[] }) => {
  const maxValue = Math.max(...data.map(d => d.value), 1);
  
  return (
    <div style={{ padding: '0 16px' }}>
      {data.map((item, index) => (
        <div key={item.name} style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <Text>{item.name}</Text>
            <Text strong>{item.value}</Text>
          </div>
          <Progress
            percent={(item.value / maxValue) * 100}
            showInfo={false}
            strokeColor={colors[index % colors.length]}
            size="small"
          />
        </div>
      ))}
    </div>
  );
};

// 简易折线图组件
const LineChart = ({ data }: { data: Array<{ date: string; total: number; completed: number }> }) => {
  if (data.length === 0) return <Empty description="暂无数据" />;

  const width = 100;
  const height = 60;
  const maxValue = Math.max(...data.map(d => Math.max(d.total, d.completed)), 1);
  const padding = { top: 5, right: 5, bottom: 5, left: 5 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const getX = (index: number) => padding.left + (index / (data.length - 1 || 1)) * chartWidth;
  const getY = (value: number) => padding.top + chartHeight - (value / maxValue) * chartHeight;

  const totalPath = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(d.total)}`).join(' ');
  const completedPath = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(d.completed)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 120 }}>
      <path d={totalPath} fill="none" stroke="#1890ff" strokeWidth="1.5" />
      <path d={completedPath} fill="none" stroke="#52c41a" strokeWidth="1.5" />
    </svg>
  );
};

const Statistics = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<FullStatistics | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await statisticsApi.getFullStatistics();
        setData(result);
      } catch (error: unknown) {
        const err = error as { message?: string };
        message.error(err.message || '获取统计数据失败');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // 雷达图数据
  const radarData = useMemo(() => {
    if (!data?.dimensionScores) return [];
    return Object.entries(data.dimensionScores).map(([key, value]) => ({
      name: dimensionNameMap[key] || key,
      value,
    }));
  }, [data?.dimensionScores]);

  // 评分分布数据
  const scoreDistData = useMemo(() => {
    if (!data?.scoreDistribution) return [];
    return [
      { name: '优秀(90-100)', value: data.scoreDistribution.excellent },
      { name: '良好(80-89)', value: data.scoreDistribution.good },
      { name: '合格(70-79)', value: data.scoreDistribution.qualified },
      { name: '一般(60-69)', value: data.scoreDistribution.average },
      { name: '较差(<60)', value: data.scoreDistribution.poor },
    ];
  }, [data?.scoreDistribution]);

  // 录用建议分布数据
  const recommendData = useMemo(() => {
    if (!data?.recommendationDistribution) return [];
    return [
      { name: '强烈推荐', value: data.recommendationDistribution.stronglyRecommend },
      { name: '推荐', value: data.recommendationDistribution.recommend },
      { name: '待定', value: data.recommendationDistribution.pending },
      { name: '不推荐', value: data.recommendationDistribution.notRecommend },
    ];
  }, [data?.recommendationDistribution]);

  // 岗位表格列
  const positionColumns = [
    {
      title: '岗位名称',
      dataIndex: 'title',
      key: 'title',
      render: (title: string, record: PositionStat) => (
        <a onClick={() => navigate(`/dashboard/positions/${record.id}`)}>{title}</a>
      ),
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department',
      render: (dept: string) => dept || '-',
    },
    {
      title: '面试数',
      dataIndex: 'interviewCount',
      key: 'interviewCount',
    },
    {
      title: '已完成',
      dataIndex: 'completedCount',
      key: 'completedCount',
    },
    {
      title: '平均分',
      dataIndex: 'avgScore',
      key: 'avgScore',
      render: (score: number | null) =>
        score !== null ? (
          <Tag color={getScoreColor(score)}>{score}分</Tag>
        ) : '-',
    },
    {
      title: '通过率',
      dataIndex: 'passRate',
      key: 'passRate',
      render: (rate: number | null) =>
        rate !== null ? (
          <Progress percent={rate} size="small" style={{ width: 100 }} />
        ) : '-',
    },
  ];

  // 最近面试表格列
  const recentColumns = [
    {
      title: '候选人',
      key: 'candidate',
      render: (_: unknown, record: RecentInterview) =>
        record.candidate?.username || record.candidateName || '-',
    },
    {
      title: '岗位',
      dataIndex: ['position', 'title'],
      key: 'position',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={statusMap[status]?.color}>{statusMap[status]?.text || status}</Tag>
      ),
    },
    {
      title: '评分',
      key: 'score',
      render: (_: unknown, record: RecentInterview) =>
        record.report?.overallScore ? (
          <Tag color={getScoreColor(record.report.overallScore)}>{record.report.overallScore}分</Tag>
        ) : '-',
    },
    {
      title: '时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => dayjs(date).format('MM-DD HH:mm'),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: RecentInterview) => (
        <a onClick={() => navigate(`/dashboard/interviews/${record.id}`)}>查看</a>
      ),
    },
  ];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!data) {
    return <Empty description="暂无统计数据" />;
  }

  const { overview, durationStats } = data;

  return (
    <div>
      <Title level={4} style={{ marginBottom: 24 }}>数据统计</Title>

      {/* 概览卡片 */}
      <Row gutter={[16, 16]}>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="面试总数"
              value={overview.totalInterviews}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="已完成"
              value={overview.completedInterviews}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="待面试"
              value={overview.pendingInterviews}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="完成率"
              value={overview.completionRate}
              suffix="%"
              prefix={<RiseOutlined />}
              valueStyle={{ color: overview.completionRate >= 50 ? '#52c41a' : '#faad14' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="候选人数"
              value={overview.totalCandidates}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="岗位总数"
              value={overview.totalPositions}
              prefix={<AppstoreOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="活跃岗位"
              value={overview.activePositions}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="平均时长"
              value={durationStats.avg > 0 ? Math.round(durationStats.avg / 60) : 0}
              suffix="分钟"
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* 图表区域 */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {/* 能力雷达图 */}
        <Col xs={24} md={8}>
          <Card title={<><TrophyOutlined /> 能力维度平均分</>}>
            {radarData.length > 0 && radarData.some(d => d.value > 0) ? (
              <>
                <RadarChart data={radarData} />
                <div style={{ marginTop: 16 }}>
                  {radarData.map((item) => (
                    <div key={item.name} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <Text type="secondary">{item.name}</Text>
                      <Text style={{ color: getScoreColor(item.value) }}>{item.value}分</Text>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <Empty description="暂无评分数据" />
            )}
          </Card>
        </Col>

        {/* 评分分布 */}
        <Col xs={24} md={8}>
          <Card title="评分分布">
            {scoreDistData.some(d => d.value > 0) ? (
              <BarChart
                data={scoreDistData}
                colors={['#52c41a', '#1890ff', '#faad14', '#fa8c16', '#f5222d']}
              />
            ) : (
              <Empty description="暂无评分数据" />
            )}
          </Card>
        </Col>

        {/* 录用建议分布 */}
        <Col xs={24} md={8}>
          <Card title="录用建议分布">
            {recommendData.some(d => d.value > 0) ? (
              <BarChart
                data={recommendData}
                colors={['#52c41a', '#1890ff', '#faad14', '#f5222d']}
              />
            ) : (
              <Empty description="暂无建议数据" />
            )}
          </Card>
        </Col>
      </Row>

      {/* 面试趋势 */}
      <Card title="面试趋势（近30天）" style={{ marginTop: 16 }}>
        <Row align="middle">
          <Col span={20}>
            <LineChart data={data.trend} />
          </Col>
          <Col span={4}>
            <Space direction="vertical" size="small">
              <div><span style={{ display: 'inline-block', width: 12, height: 12, background: '#1890ff', marginRight: 8 }} />面试总数</div>
              <div><span style={{ display: 'inline-block', width: 12, height: 12, background: '#52c41a', marginRight: 8 }} />已完成</div>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 岗位统计 */}
      <Card title="岗位统计" style={{ marginTop: 16 }}>
        <Table
          rowKey="id"
          columns={positionColumns}
          dataSource={data.positionStats}
          pagination={false}
          size="small"
        />
      </Card>

      {/* 最近面试 */}
      <Card title="最近面试" style={{ marginTop: 16 }}>
        <Table
          rowKey="id"
          columns={recentColumns}
          dataSource={data.recentInterviews}
          pagination={false}
          size="small"
        />
      </Card>
    </div>
  );
};

export default Statistics;
