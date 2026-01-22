import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Form, Input, Button, Typography, Spin, message, Descriptions, Tag, Result } from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined, TeamOutlined, FileTextOutlined } from '@ant-design/icons';
import { positionInviteApi, interviewApi } from '../../api/interview';

const { Title, Paragraph, Text } = Typography;

interface PositionInfo {
  id: number;
  title: string;
  department?: string;
  jd: string;
  skills?: string;
  _count: { questions: number };
}

const PublicInterview = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [position, setPosition] = useState<PositionInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPosition = async () => {
      if (!code) return;
      try {
        const data = await positionInviteApi.getByInviteCode(code);
        setPosition(data);
      } catch (err: unknown) {
        const error = err as { message?: string };
        setError(error.message || '邀请链接无效');
      } finally {
        setLoading(false);
      }
    };

    fetchPosition();
  }, [code]);

  const handleSubmit = async (values: { name: string; email: string; phone?: string }) => {
    if (!code) return;
    setSubmitting(true);
    try {
      const interview = await interviewApi.createPublic({
        positionInviteCode: code,
        name: values.name,
        email: values.email,
        phone: values.phone,
      });
      message.success('报名成功，即将进入面试');
      // 跳转到面试房间
      navigate(`/interview/room/${interview.id}`);
    } catch (err: unknown) {
      const error = err as { message?: string };
      message.error(error.message || '报名失败');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f0f2f5' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (error || !position) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f0f2f5' }}>
        <Result
          status="error"
          title="链接无效"
          subTitle={error || '该面试邀请链接不存在或已失效'}
          extra={
            <Button type="primary" onClick={() => navigate('/')}>
              返回首页
            </Button>
          }
        />
      </div>
    );
  }

  const skills = position.skills ? JSON.parse(position.skills) : [];

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '40px 20px' }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        {/* 岗位信息 */}
        <Card style={{ marginBottom: 24 }}>
          <Title level={3} style={{ marginBottom: 8 }}>
            <TeamOutlined style={{ marginRight: 8 }} />
            {position.title}
          </Title>
          {position.department && (
            <Tag color="blue" style={{ marginBottom: 16 }}>{position.department}</Tag>
          )}
          
          <Descriptions column={1} style={{ marginBottom: 16 }}>
            <Descriptions.Item label={<><FileTextOutlined /> 岗位描述</>}>
              <Paragraph style={{ marginBottom: 0, whiteSpace: 'pre-wrap' }}>
                {position.jd}
              </Paragraph>
            </Descriptions.Item>
          </Descriptions>

          {skills.length > 0 && (
            <div>
              <Text strong>技能要求：</Text>
              <div style={{ marginTop: 8 }}>
                {skills.map((skill: string, index: number) => (
                  <Tag key={index} color="geekblue" style={{ marginBottom: 4 }}>{skill}</Tag>
                ))}
              </div>
            </div>
          )}

          <div style={{ marginTop: 16, padding: '12px 16px', background: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: 6 }}>
            <Text>本次面试共 <Text strong>{position._count.questions}</Text> 道题目，由 AI 面试官进行，请确保环境安静、网络稳定。</Text>
          </div>
        </Card>

        {/* 报名表单 */}
        <Card title="填写信息开始面试">
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
          >
            <Form.Item
              name="name"
              label="姓名"
              rules={[{ required: true, message: '请输入姓名' }]}
            >
              <Input prefix={<UserOutlined />} placeholder="请输入您的姓名" size="large" />
            </Form.Item>

            <Form.Item
              name="email"
              label="邮箱"
              rules={[
                { required: true, message: '请输入邮箱' },
                { type: 'email', message: '请输入有效的邮箱地址' },
              ]}
            >
              <Input prefix={<MailOutlined />} placeholder="请输入您的邮箱" size="large" />
            </Form.Item>

            <Form.Item
              name="phone"
              label="手机号（选填）"
            >
              <Input prefix={<PhoneOutlined />} placeholder="请输入您的手机号" size="large" />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" loading={submitting} block size="large">
                开始 AI 面试
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </div>
    </div>
  );
};

export default PublicInterview;
