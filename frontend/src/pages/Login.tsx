import { useState } from 'react';
import { Form, Input, Button, Card, message, Tabs, Radio, Space } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, BankOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import type { UserRole } from '../types';

const Login = () => {
  const [activeTab, setActiveTab] = useState('login');
  const { login, register, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const onLogin = async (values: { username: string; password: string; role: UserRole }) => {
    try {
      await login(values);
      message.success('登录成功');
      navigate('/dashboard', { replace: true });
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err.message || '登录失败');
    }
  };

  const onRegister = async (values: { email: string; username: string; password: string; confirmPassword: string; company?: string }) => {
    try {
      const { confirmPassword: _, ...registerData } = values;
      await register(registerData);
      message.success('注册成功，请登录');
      setActiveTab('login');
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err.message || '注册失败');
    }
  };

  const items = [
    {
      key: 'login',
      label: '登录',
      children: (
        <Form name="login" onFinish={onLogin} autoComplete="off" initialValues={{ role: 'CANDIDATE' }}>
          <Form.Item
            name="username"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input prefix={<UserOutlined />} placeholder="用户名" size="large" />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="密码" size="large" />
          </Form.Item>
          <Form.Item
            name="role"
            label="选择身份"
            rules={[{ required: true, message: '请选择身份' }]}
          >
            <Radio.Group>
              <Space direction="vertical">
                <Radio value="CANDIDATE">候选人 - 参加面试</Radio>
                <Radio value="HR">HR - 管理招聘</Radio>
              </Space>
            </Radio.Group>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={isLoading} block size="large">
              登录
            </Button>
          </Form.Item>
        </Form>
      ),
    },
    {
      key: 'register',
      label: '注册',
      children: (
        <Form name="register" onFinish={onRegister} autoComplete="off">
          <Form.Item
            name="email"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入有效的邮箱地址' },
            ]}
          >
            <Input prefix={<MailOutlined />} placeholder="邮箱" size="large" />
          </Form.Item>
          <Form.Item
            name="username"
            rules={[
              { required: true, message: '请输入用户名' },
              { min: 2, max: 20, message: '用户名2-20个字符' },
            ]}
          >
            <Input prefix={<UserOutlined />} placeholder="用户名" size="large" />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[
              { required: true, message: '请输入密码' },
              { min: 6, max: 32, message: '密码6-32个字符' },
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="密码" size="large" />
          </Form.Item>
          <Form.Item
            name="confirmPassword"
            dependencies={['password']}
            rules={[
              { required: true, message: '请确认密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('两次密码输入不一致'));
                },
              }),
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="确认密码" size="large" />
          </Form.Item>
          <Form.Item name="company">
            <Input prefix={<BankOutlined />} placeholder="公司名称（选填）" size="large" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={isLoading} block size="large">
              注册
            </Button>
          </Form.Item>
        </Form>
      ),
    },
  ];

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      background: 'linear-gradient(135deg, #1890ff 0%, #722ed1 100%)',
    }}>
      <Card style={{ width: 420, boxShadow: '0 8px 24px rgba(0,0,0,0.2)', borderRadius: 8 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600, color: '#1890ff' }}>AI 智能面试平台</h1>
          <p style={{ margin: '8px 0 0', color: '#888', fontSize: 14 }}>基于大语言模型的智能招聘面试系统</p>
        </div>
        <Tabs activeKey={activeTab} onChange={setActiveTab} items={items} centered />
      </Card>
    </div>
  );
};

export default Login;
