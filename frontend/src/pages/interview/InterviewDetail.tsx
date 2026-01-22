import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Descriptions, Tag, Button, Space, Spin, message, Timeline, Typography, Divider, Empty, Modal } from 'antd';
import { ArrowLeftOutlined, UserOutlined, ClockCircleOutlined, FileTextOutlined, VideoCameraOutlined, PlayCircleOutlined, BarChartOutlined } from '@ant-design/icons';
import { interviewApi, type Interview, type InterviewStatus } from '../../api/interview';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;

// 获取完整的媒体 URL
const getMediaUrl = (path: string | undefined) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  const baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3000';
  return `${baseUrl}${path}`;
};

const statusMap: Record<InterviewStatus, { color: string; text: string }> = {
  PENDING: { color: 'default', text: '待面试' },
  IN_PROGRESS: { color: 'processing', text: '进行中' },
  COMPLETED: { color: 'success', text: '已完成' },
  CANCELLED: { color: 'error', text: '已取消' },
};

interface InterviewWithDetails extends Interview {
  videoUrl?: string;
  position: {
    id: number;
    title: string;
    department?: string;
    questions?: Array<{
      id: number;
      content: string;
      type: string;
    }>;
  };
  answers?: Array<{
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
  report?: {
    id: number;
    summary?: string;
    overallScore?: number;
    recommendation?: string;
    scores?: string;
  };
}

const InterviewDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [interview, setInterview] = useState<InterviewWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [videoModalOpen, setVideoModalOpen] = useState(false);

  useEffect(() => {
    const fetchInterview = async () => {
      if (!id) return;
      try {
        const data = await interviewApi.getById(parseInt(id)) as InterviewWithDetails;
        setInterview(data);
      } catch (error: unknown) {
        const err = error as { message?: string };
        message.error(err.message || '获取面试详情失败');
      } finally {
        setLoading(false);
      }
    };

    fetchInterview();
  }, [id]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!interview) {
    return (
      <Empty description="面试不存在">
        <Button type="primary" onClick={() => navigate('/dashboard/interviews')}>
          返回列表
        </Button>
      </Empty>
    );
  }

  const getCandidateInfo = () => {
    if (interview.candidate) {
      return {
        name: interview.candidate.username,
        email: interview.candidate.email,
      };
    }
    return {
      name: interview.candidateName || '-',
      email: interview.candidateEmail || '-',
      phone: interview.candidatePhone,
    };
  };

  const candidateInfo = getCandidateInfo();

  return (
    <div>
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('/dashboard/interviews')}
        style={{ marginBottom: 16 }}
      >
        返回列表
      </Button>

      <Card style={{ marginBottom: 16 }}>
        <Space style={{ marginBottom: 16 }}>
          <Title level={4} style={{ margin: 0 }}>{interview.position.title}</Title>
          <Tag color={statusMap[interview.status].color}>{statusMap[interview.status].text}</Tag>
        </Space>

        <Descriptions column={3}>
          <Descriptions.Item label={<><UserOutlined /> 候选人</>}>
            {candidateInfo.name}
          </Descriptions.Item>
          <Descriptions.Item label="邮箱">{candidateInfo.email}</Descriptions.Item>
          <Descriptions.Item label="手机">{candidateInfo.phone || '-'}</Descriptions.Item>
          <Descriptions.Item label={<><ClockCircleOutlined /> 创建时间</>}>
            {dayjs(interview.createdAt).format('YYYY-MM-DD HH:mm')}
          </Descriptions.Item>
          <Descriptions.Item label="开始时间">
            {interview.startTime ? dayjs(interview.startTime).format('YYYY-MM-DD HH:mm') : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="面试时长">
            {interview.duration ? `${Math.floor(interview.duration / 60)}分${interview.duration % 60}秒` : '-'}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      {/* 面试视频 */}
      {interview.videoUrl && (
        <Card 
          title={<><VideoCameraOutlined /> 面试视频</>} 
          style={{ marginBottom: 16 }}
          extra={
            <Button 
              type="primary" 
              icon={<PlayCircleOutlined />}
              onClick={() => setVideoModalOpen(true)}
            >
              播放视频
            </Button>
          }
        >
          <video
            src={getMediaUrl(interview.videoUrl)}
            controls
            style={{ 
              width: '100%', 
              maxHeight: 400, 
              backgroundColor: '#000',
              borderRadius: 8,
            }}
          />
        </Card>
      )}

      {/* 视频弹窗 */}
      <Modal
        title="面试视频"
        open={videoModalOpen}
        onCancel={() => setVideoModalOpen(false)}
        footer={null}
        width={800}
        destroyOnClose
      >
        {interview.videoUrl && (
          <video
            src={getMediaUrl(interview.videoUrl)}
            controls
            autoPlay
            style={{ width: '100%', backgroundColor: '#000' }}
          />
        )}
      </Modal>

      {/* 面试报告 */}
      {interview.report && (
        <Card 
          title={<><FileTextOutlined /> 面试报告</>} 
          style={{ marginBottom: 16 }}
          extra={
            <Button 
              type="primary" 
              icon={<BarChartOutlined />}
              onClick={() => navigate(`/dashboard/reports/${interview.id}`)}
            >
              查看完整报告
            </Button>
          }
        >
          <Descriptions column={2}>
            <Descriptions.Item label="综合评分">
              <Tag 
                color={
                  interview.report.overallScore && interview.report.overallScore >= 80 
                    ? 'green' 
                    : interview.report.overallScore && interview.report.overallScore >= 60 
                      ? 'orange' 
                      : 'red'
                } 
                style={{ fontSize: 16 }}
              >
                {interview.report.overallScore} 分
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="录用建议">
              <Tag color={
                interview.report.recommendation === '强烈推荐' ? 'green' :
                interview.report.recommendation === '推荐' ? 'blue' :
                interview.report.recommendation === '待定' ? 'orange' : 'red'
              }>
                {interview.report.recommendation}
              </Tag>
            </Descriptions.Item>
          </Descriptions>
          <Divider />
          <Title level={5}>面试总结</Title>
          <Paragraph>{interview.report.summary || '暂无总结'}</Paragraph>
        </Card>
      )}

      {/* 答题记录 */}
      <Card title="答题记录">
        {interview.answers && interview.answers.length > 0 ? (
          <Timeline
            items={interview.answers.map((answer, index) => ({
              children: (
                <div key={answer.id}>
                  <Text strong>问题 {index + 1}：</Text>
                  <Text>{answer.question.content}</Text>
                  <div style={{ marginTop: 8, padding: '8px 12px', background: '#f5f5f5', borderRadius: 4 }}>
                    <Text type="secondary">回答：</Text>
                    <Paragraph style={{ marginBottom: 0 }}>{answer.content || '未作答'}</Paragraph>
                    {answer.audioUrl && (
                      <div style={{ marginTop: 8 }}>
                        <audio src={getMediaUrl(answer.audioUrl)} controls style={{ width: '100%', height: 32 }} />
                      </div>
                    )}
                  </div>
                  {answer.score !== undefined && answer.score !== null && (
                    <div style={{ marginTop: 8 }}>
                      <Tag color={answer.score >= 80 ? 'green' : answer.score >= 60 ? 'orange' : 'red'}>
                        {answer.score} 分
                      </Tag>
                      {answer.analysis && <Text type="secondary"> {answer.analysis}</Text>}
                    </div>
                  )}
                </div>
              ),
            }))}
          />
        ) : (
          <Empty description="暂无答题记录" />
        )}
      </Card>
    </div>
  );
};

export default InterviewDetail;
