import { useState, useEffect, useCallback } from 'react';
import { Card, Descriptions, Tag, Button, Space, message, Empty, Tabs, Modal, Input, Typography } from 'antd';
import { EditOutlined, ArrowLeftOutlined, LinkOutlined, CopyOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { positionApi } from '../../api/position';
import { questionApi } from '../../api/question';
import { positionInviteApi } from '../../api/interview';
import QuestionList from '../../components/QuestionList';
import type { Position, PositionStatus, Question } from '../../types';

const { Text } = Typography;

const statusMap: Record<PositionStatus, { color: string; text: string }> = {
  DRAFT: { color: 'default', text: '草稿' },
  ACTIVE: { color: 'green', text: '招聘中' },
  CLOSED: { color: 'red', text: '已关闭' },
};

const PositionDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(false);
  const [position, setPosition] = useState<Position | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [inviteModalVisible, setInviteModalVisible] = useState(false);
  const [inviteLink, setInviteLink] = useState('');
  const [generatingLink, setGeneratingLink] = useState(false);

  const fetchPosition = useCallback(async (positionId: number) => {
    setLoading(true);
    try {
      const data = await positionApi.getById(positionId);
      setPosition({
        ...data,
        skills: typeof data.skills === 'string' ? JSON.parse(data.skills) : data.skills,
      });
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err.message || '获取岗位失败');
      navigate('/dashboard/positions');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const fetchQuestions = useCallback(async (positionId: number) => {
    setQuestionsLoading(true);
    try {
      const data = await questionApi.getByPosition(positionId);
      // 解析 followUps JSON
      setQuestions(data.map(q => ({
        ...q,
        followUps: typeof q.followUps === 'string' ? JSON.parse(q.followUps) : q.followUps,
      })));
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err.message || '获取题目失败');
    } finally {
      setQuestionsLoading(false);
    }
  }, []);

  const handleGenerateInviteLink = async () => {
    if (!id) return;
    setGeneratingLink(true);
    try {
      const result = await positionInviteApi.generateInviteCode(Number(id));
      const link = `${window.location.origin}/interview/join/${result.inviteCode}`;
      setInviteLink(link);
      setInviteModalVisible(true);
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err.message || '生成链接失败');
    } finally {
      setGeneratingLink(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(inviteLink);
    message.success('链接已复制到剪贴板');
  };

  useEffect(() => {
    if (id) {
      const positionId = Number(id);
      fetchPosition(positionId);
      fetchQuestions(positionId);
    }
  }, [id, fetchPosition, fetchQuestions]);

  if (!position && !loading) {
    return <Empty description="岗位不存在" />;
  }

  const tabItems = [
    {
      key: 'info',
      label: '岗位信息',
      children: (
        <Descriptions column={2} bordered>
          <Descriptions.Item label="岗位名称">{position?.title}</Descriptions.Item>
          <Descriptions.Item label="部门">{position?.department || '-'}</Descriptions.Item>
          <Descriptions.Item label="状态">
            {position && <Tag color={statusMap[position.status].color}>{statusMap[position.status].text}</Tag>}
          </Descriptions.Item>
          <Descriptions.Item label="创建人">{position?.creator?.username || '-'}</Descriptions.Item>
          <Descriptions.Item label="创建时间">
            {position?.createdAt ? new Date(position.createdAt).toLocaleString('zh-CN') : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="更新时间">
            {position?.updatedAt ? new Date(position.updatedAt).toLocaleString('zh-CN') : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="技能要求" span={2}>
            {position?.skills?.length ? (
              <Space wrap>
                {(position.skills as string[]).map((skill) => <Tag key={skill} color="blue">{skill}</Tag>)}
              </Space>
            ) : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="职位描述" span={2}>
            <div style={{ whiteSpace: 'pre-wrap' }}>{position?.jd || '-'}</div>
          </Descriptions.Item>
        </Descriptions>
      ),
    },
    {
      key: 'questions',
      label: `题目管理 (${questions.length})`,
      children: (
        <QuestionList
          positionId={Number(id)}
          questions={questions}
          loading={questionsLoading}
          onRefresh={() => fetchQuestions(Number(id))}
        />
      ),
    },
  ];

  return (
    <Card
      title={
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/dashboard/positions')}>返回</Button>
          <span>{position?.title}</span>
        </Space>
      }
      extra={
        <Space>
          <Button 
            icon={<LinkOutlined />} 
            onClick={handleGenerateInviteLink}
            loading={generatingLink}
            disabled={questions.length === 0}
            title={questions.length === 0 ? '请先添加面试题目' : ''}
          >
            生成面试链接
          </Button>
          <Button type="primary" icon={<EditOutlined />} onClick={() => navigate(`/dashboard/positions/${id}/edit`)}>
            编辑岗位
          </Button>
        </Space>
      }
      loading={loading}
      bordered={false}
    >
      <Tabs items={tabItems} />

      {/* 面试链接弹窗 */}
      <Modal
        title="面试邀请链接"
        open={inviteModalVisible}
        onCancel={() => setInviteModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setInviteModalVisible(false)}>
            关闭
          </Button>,
          <Button key="copy" type="primary" icon={<CopyOutlined />} onClick={handleCopyLink}>
            复制链接
          </Button>,
        ]}
      >
        <div style={{ marginBottom: 16 }}>
          <Text type="secondary">将此链接分享给候选人，候选人可直接填写信息后开始 AI 面试：</Text>
        </div>
        <Input.TextArea
          value={inviteLink}
          readOnly
          rows={3}
          style={{ marginBottom: 16 }}
        />
        <div style={{ padding: '12px 16px', background: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: 6 }}>
          <Text type="secondary">
            提示：链接长期有效，候选人无需注册账号即可参与面试。
          </Text>
        </div>
      </Modal>
    </Card>
  );
};

export default PositionDetail;
