import { useState, useEffect, useMemo } from 'react';
import { Table, Tag, Button, Space, Card, Tabs, message, Popconfirm, Typography, Statistic, Row, Col, Tooltip, Select, InputNumber } from 'antd';
import { EyeOutlined, StopOutlined, UserOutlined, ClockCircleOutlined, CheckCircleOutlined, ExclamationCircleOutlined, VideoCameraOutlined, FileTextOutlined, FilterOutlined, ClearOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { interviewApi, type Interview, type InterviewStatus } from '../../api/interview';
import { positionApi } from '../../api/position';
import type { Position } from '../../types';
import dayjs from 'dayjs';

const { Text } = Typography;

const statusMap: Record<InterviewStatus, { color: string; text: string }> = {
  PENDING: { color: 'default', text: '待面试' },
  IN_PROGRESS: { color: 'processing', text: '进行中' },
  COMPLETED: { color: 'success', text: '已完成' },
  CANCELLED: { color: 'error', text: '已取消' },
};

const InterviewList = () => {
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [statistics, setStatistics] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [positions, setPositions] = useState<Position[]>([]);
  
  // 筛选条件
  const [selectedPosition, setSelectedPosition] = useState<number | undefined>();
  const [minScore, setMinScore] = useState<number | undefined>();
  const [maxScore, setMaxScore] = useState<number | undefined>();

  const fetchInterviews = async (status?: InterviewStatus) => {
    setLoading(true);
    try {
      const data = await interviewApi.getAll(status);
      setInterviews(data);
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err.message || '获取面试列表失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const data = await interviewApi.getStatistics();
      setStatistics(data);
    } catch (error) {
      console.error('获取统计失败:', error);
    }
  };

  const fetchPositions = async () => {
    try {
      const data = await positionApi.getAll();
      setPositions(data);
    } catch (error) {
      console.error('获取岗位失败:', error);
    }
  };

  useEffect(() => {
    fetchStatistics();
    fetchInterviews();
    fetchPositions();
  }, []);

  // 根据筛选条件过滤数据
  const filteredInterviews = useMemo(() => {
    return interviews.filter(item => {
      // 岗位筛选
      if (selectedPosition && item.position.id !== selectedPosition) {
        return false;
      }
      // 评分筛选
      const score = item.report?.overallScore;
      if (minScore !== undefined && (score === undefined || score < minScore)) {
        return false;
      }
      if (maxScore !== undefined && (score === undefined || score > maxScore)) {
        return false;
      }
      return true;
    });
  }, [interviews, selectedPosition, minScore, maxScore]);

  const clearFilters = () => {
    setSelectedPosition(undefined);
    setMinScore(undefined);
    setMaxScore(undefined);
  };

  const hasFilters = selectedPosition !== undefined || minScore !== undefined || maxScore !== undefined;

  const handleTabChange = (key: string) => {
    setActiveTab(key);
    if (key === 'all') {
      fetchInterviews();
    } else {
      fetchInterviews(key as InterviewStatus);
    }
  };

  const handleCancel = async (id: number) => {
    try {
      await interviewApi.cancel(id);
      message.success('已取消面试');
      fetchInterviews(activeTab === 'all' ? undefined : activeTab as InterviewStatus);
      fetchStatistics();
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err.message || '取消失败');
    }
  };

  const getCandidateName = (record: Interview) => {
    if (record.candidate) {
      return record.candidate.username;
    }
    return record.candidateName || '-';
  };

  const getCandidateEmail = (record: Interview) => {
    if (record.candidate) {
      return record.candidate.email;
    }
    return record.candidateEmail || '-';
  };

  const columns = [
    {
      title: '岗位',
      dataIndex: ['position', 'title'],
      width: 150,
    },
    {
      title: '候选人',
      key: 'candidate',
      width: 120,
      render: (_: unknown, record: Interview) => getCandidateName(record),
    },
    {
      title: '邮箱',
      key: 'email',
      width: 180,
      render: (_: unknown, record: Interview) => (
        <Text copyable={{ text: getCandidateEmail(record) }} style={{ fontSize: 12 }}>
          {getCandidateEmail(record)}
        </Text>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: InterviewStatus, record: Interview) => (
        <Space>
          <Tag color={statusMap[status].color}>{statusMap[status].text}</Tag>
          {(record as Interview & { videoUrl?: string }).videoUrl && (
            <Tooltip title="有录制视频">
              <VideoCameraOutlined style={{ color: '#1890ff' }} />
            </Tooltip>
          )}
        </Space>
      ),
    },
    {
      title: '评分',
      key: 'score',
      width: 80,
      render: (_: unknown, record: Interview) => (
        record.report?.overallScore ? (
          <Tag color={record.report.overallScore >= 80 ? 'green' : record.report.overallScore >= 60 ? 'orange' : 'red'}>
            {record.report.overallScore}分
          </Tag>
        ) : '-'
      ),
    },
    {
      title: '面试时长',
      dataIndex: 'duration',
      width: 100,
      render: (duration: number) => duration ? `${Math.floor(duration / 60)}分${duration % 60}秒` : '-',
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      width: 160,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '操作',
      width: 200,
      render: (_: unknown, record: Interview) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/dashboard/interviews/${record.id}`)}
          >
            详情
          </Button>
          {record.status === 'COMPLETED' && (
            <Button
              type="link"
              size="small"
              icon={<FileTextOutlined />}
              onClick={() => navigate(`/dashboard/reports/${record.id}`)}
            >
              报告
            </Button>
          )}
          {record.status === 'PENDING' && (
            <Popconfirm
              title="确认取消此面试？"
              onConfirm={() => handleCancel(record.id)}
              okText="确认"
              cancelText="取消"
            >
              <Button type="link" size="small" danger icon={<StopOutlined />}>
                取消
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  const tabItems = [
    { key: 'all', label: `全部 (${statistics.total})` },
    { key: 'PENDING', label: `待面试 (${statistics.pending})` },
    { key: 'IN_PROGRESS', label: `进行中 (${statistics.inProgress})` },
    { key: 'COMPLETED', label: `已完成 (${statistics.completed})` },
  ];

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总面试"
              value={statistics.total}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="待面试"
              value={statistics.pending}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="进行中"
              value={statistics.inProgress}
              prefix={<ExclamationCircleOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="已完成"
              value={statistics.completed}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      <Card>
        {/* 筛选区域 */}
        <div style={{ marginBottom: 16, display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
          <Space>
            <FilterOutlined />
            <span>筛选：</span>
          </Space>
          <Select
            placeholder="选择岗位"
            allowClear
            style={{ width: 200 }}
            value={selectedPosition}
            onChange={setSelectedPosition}
            options={positions.map(p => ({ label: p.title, value: p.id }))}
          />
          <Space>
            <span>评分：</span>
            <InputNumber
              placeholder="最低分"
              min={0}
              max={100}
              style={{ width: 100 }}
              value={minScore}
              onChange={(v) => setMinScore(v ?? undefined)}
            />
            <span>-</span>
            <InputNumber
              placeholder="最高分"
              min={0}
              max={100}
              style={{ width: 100 }}
              value={maxScore}
              onChange={(v) => setMaxScore(v ?? undefined)}
            />
          </Space>
          {hasFilters && (
            <Button icon={<ClearOutlined />} onClick={clearFilters}>
              清除筛选
            </Button>
          )}
          {hasFilters && (
            <Tag color="blue">
              已筛选 {filteredInterviews.length} / {interviews.length} 条
            </Tag>
          )}
        </div>
        <Tabs activeKey={activeTab} onChange={handleTabChange} items={tabItems} />
        <Table
          rowKey="id"
          columns={columns}
          dataSource={filteredInterviews}
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
};

export default InterviewList;
