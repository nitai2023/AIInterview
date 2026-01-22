import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Spin, message, List, Tag, Button, Typography, Space } from 'antd';
import {
  UserOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  AppstoreOutlined,
  RightOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { statisticsApi, type OverviewData, type RecentInterview } from '../api/statistics';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

// 状态映射
const statusMap: Record<string, { color: string; text: string }> = {
  PENDING: { color: 'default', text: '待面试' },
  IN_PROGRESS: { color: 'processing', text: '进行中' },
  COMPLETED: { color: 'success', text: '已完成' },
  CANCELLED: { color: 'error', text: '已取消' },
};

const Dashboard = () => {
  const { user, currentRole } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [recentInterviews, setRecentInterviews] = useState<RecentInterview[]>([]);

  const isSubRoute = location.pathname !== '/dashboard';

  // 仅 HR 模式加载统计数据
  useEffect(() => {
    if (isSubRoute) return;
    if (currentRole === 'HR') {
      const fetchData = async () => {
        setLoading(true);
        try {
          const [overviewData, recentData] = await Promise.all([
            statisticsApi.getOverview(),
            statisticsApi.getRecentInterviews(5),
          ]);
          setOverview(overviewData);
          setRecentInterviews(recentData);
        } catch (error: unknown) {
          const err = error as { message?: string };
          message.error(err.message || '获取数据失败');
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }
  }, [currentRole, isSubRoute]);

  // 如果是子路由，只渲染 Outlet
  if (isSubRoute) {
    return <Outlet />;
  }

  // 候选人首页
  if (currentRole === 'CANDIDATE') {
    return (
      <div>
        <Title level={4}>欢迎回来，{user?.username}！</Title>
        <Card style={{ marginTop: 24 }}>
          <Title level={5}>快速开始</Title>
          <p>作为候选人，您可以：</p>
          <ul>
            <li>查看您的面试安排</li>
            <li>参加AI智能面试</li>
            <li>查看面试结果和反馈</li>
          </ul>
          <Button type="primary" onClick={() => navigate('/dashboard/my-interviews')}>
            查看我的面试
          </Button>
        </Card>
      </div>
    );
  }

  // HR 首页
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }}>欢迎回来，{user?.username}！</Title>
        <Button
          type="primary"
          icon={<BarChartOutlined />}
          onClick={() => navigate('/dashboard/statistics')}
        >
          查看详细统计
        </Button>
      </div>

      {/* 概览卡片 */}
      <Row gutter={[16, 16]}>
        <Col xs={12} sm={6}>
          <Card hoverable onClick={() => navigate('/dashboard/interviews')}>
            <Statistic
              title="面试总数"
              value={overview?.totalInterviews || 0}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card hoverable onClick={() => navigate('/dashboard/interviews')}>
            <Statistic
              title="已完成"
              value={overview?.completedInterviews || 0}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card hoverable onClick={() => navigate('/dashboard/interviews')}>
            <Statistic
              title="待面试"
              value={overview?.pendingInterviews || 0}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card hoverable onClick={() => navigate('/dashboard/positions')}>
            <Statistic
              title="岗位数"
              value={overview?.totalPositions || 0}
              prefix={<AppstoreOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {/* 最近面试 */}
        <Col xs={24} md={16}>
          <Card
            title="最近面试"
            extra={
              <Button type="link" onClick={() => navigate('/dashboard/interviews')}>
                查看全部 <RightOutlined />
              </Button>
            }
          >
            {recentInterviews.length > 0 ? (
              <List
                itemLayout="horizontal"
                dataSource={recentInterviews}
                renderItem={(item) => (
                  <List.Item
                    actions={[
                      <Button
                        type="link"
                        key="view"
                        onClick={() => navigate(`/dashboard/interviews/${item.id}`)}
                      >
                        查看
                      </Button>,
                    ]}
                  >
                    <List.Item.Meta
                      title={
                        <Space>
                          <Text strong>{item.candidate?.username || item.candidateName || '未知候选人'}</Text>
                          <Tag color={statusMap[item.status]?.color}>
                            {statusMap[item.status]?.text || item.status}
                          </Tag>
                          {item.report?.overallScore && (
                            <Tag color={item.report.overallScore >= 80 ? 'green' : item.report.overallScore >= 60 ? 'orange' : 'red'}>
                              {item.report.overallScore}分
                            </Tag>
                          )}
                        </Space>
                      }
                      description={
                        <Space>
                          <Text type="secondary">{item.position.title}</Text>
                          <Text type="secondary">·</Text>
                          <Text type="secondary">{dayjs(item.createdAt).format('MM-DD HH:mm')}</Text>
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>
                暂无面试记录
              </div>
            )}
          </Card>
        </Col>

        {/* 快速操作 */}
        <Col xs={24} md={8}>
          <Card title="快速操作">
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <Button
                block
                type="primary"
                icon={<AppstoreOutlined />}
                onClick={() => navigate('/dashboard/positions')}
              >
                管理岗位
              </Button>
              <Button
                block
                icon={<FileTextOutlined />}
                onClick={() => navigate('/dashboard/interviews')}
              >
                管理面试
              </Button>
              <Button
                block
                icon={<BarChartOutlined />}
                onClick={() => navigate('/dashboard/statistics')}
              >
                数据统计
              </Button>
            </Space>
          </Card>

          <Card title="数据概览" style={{ marginTop: 16 }}>
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text type="secondary">候选人数</Text>
                <Text strong>{overview?.totalCandidates || 0}</Text>
              </div>
            </div>
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text type="secondary">活跃岗位</Text>
                <Text strong>{overview?.activePositions || 0}</Text>
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text type="secondary">完成率</Text>
                <Text strong style={{ color: (overview?.completionRate || 0) >= 50 ? '#52c41a' : '#faad14' }}>
                  {overview?.completionRate || 0}%
                </Text>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
