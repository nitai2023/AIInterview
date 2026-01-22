import { useState, useEffect } from 'react';
import { Form, Input, Button, Select, Card, message, Space, Tag } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { positionApi } from '../../api/position';
import type { CreatePositionParams } from '../../api/position';

const { TextArea } = Input;

interface Props {
  mode: 'create' | 'edit';
}

const PositionForm = ({ mode }: Props) => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');

  const isEdit = mode === 'edit';

  useEffect(() => {
    if (isEdit && id) {
      fetchPosition(Number(id));
    }
  }, [isEdit, id]);

  const fetchPosition = async (positionId: number) => {
    try {
      const data = await positionApi.getById(positionId);
      const parsedSkills = typeof data.skills === 'string' ? JSON.parse(data.skills) : data.skills || [];
      form.setFieldsValue({
        title: data.title,
        department: data.department,
        jd: data.jd,
        status: data.status,
      });
      setSkills(parsedSkills);
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err.message || '获取岗位失败');
      navigate('/dashboard/positions');
    }
  };

  const handleAddSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setSkillInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSkill();
    }
  };

  const onFinish = async (values: Omit<CreatePositionParams, 'skills'>) => {
    setLoading(true);
    try {
      const params: CreatePositionParams = {
        ...values,
        skills: skills.length > 0 ? skills : undefined,
      };

      if (isEdit && id) {
        await positionApi.update(Number(id), params);
        message.success('更新成功');
      } else {
        await positionApi.create(params);
        message.success('创建成功');
      }
      navigate('/dashboard/positions');
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err.message || (isEdit ? '更新失败' : '创建失败'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title={isEdit ? '编辑岗位' : '创建岗位'} bordered={false}>
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{ status: 'ACTIVE' }}
        style={{ maxWidth: 600 }}
      >
        <Form.Item name="title" label="岗位名称" rules={[{ required: true, message: '请输入岗位名称' }]}>
          <Input placeholder="如：前端开发工程师" maxLength={50} />
        </Form.Item>

        <Form.Item name="department" label="所属部门">
          <Input placeholder="如：技术部" maxLength={30} />
        </Form.Item>

        <Form.Item name="jd" label="职位描述" rules={[{ required: true, message: '请输入职位描述' }]}>
          <TextArea rows={5} placeholder="请输入岗位职责、任职要求等..." maxLength={2000} showCount />
        </Form.Item>

        <Form.Item label="技能要求">
          <Space.Compact style={{ width: '100%' }}>
            <Input
              placeholder="输入技能后按回车添加"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <Button onClick={handleAddSkill}>添加</Button>
          </Space.Compact>
          {skills.length > 0 && (
            <div style={{ marginTop: 8 }}>
              {skills.map((skill) => (
                <Tag key={skill} closable onClose={() => setSkills(skills.filter((s) => s !== skill))} color="blue" style={{ marginBottom: 4 }}>
                  {skill}
                </Tag>
              ))}
            </div>
          )}
        </Form.Item>

        <Form.Item name="status" label="状态" rules={[{ required: true }]}>
          <Select style={{ width: 150 }}>
            <Select.Option value="DRAFT">草稿</Select.Option>
            <Select.Option value="ACTIVE">招聘中</Select.Option>
            <Select.Option value="CLOSED">已关闭</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={loading}>
              {isEdit ? '保存' : '创建'}
            </Button>
            <Button onClick={() => navigate('/dashboard/positions')}>取消</Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default PositionForm;
