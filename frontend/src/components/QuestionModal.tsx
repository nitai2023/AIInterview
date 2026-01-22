import { useEffect } from 'react';
import { Modal, Form, Input, Select, Rate, Tag } from 'antd';
import type { Question, QuestionType } from '../types';

interface Props {
  visible: boolean;
  question: Question | null;
  loading: boolean;
  onCancel: () => void;
  onSubmit: (values: {
    content: string;
    type: QuestionType;
    difficulty: number;
    category?: string;
    followUps?: string[];
  }) => void;
}

const QuestionModal = ({ visible, question, loading, onCancel, onSubmit }: Props) => {
  const [form] = Form.useForm();
  const isEdit = !!question;

  useEffect(() => {
    if (visible) {
      if (question) {
        form.setFieldsValue({
          content: question.content,
          type: question.type,
          difficulty: question.difficulty,
          category: question.category,
          followUps: question.followUps,
        });
      } else {
        form.resetFields();
        form.setFieldsValue({ difficulty: 3 });
      }
    }
  }, [visible, question, form]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      onSubmit(values);
    } catch {
      // validation failed
    }
  };

  return (
    <Modal
      title={isEdit ? '编辑题目' : '添加题目'}
      open={visible}
      onOk={handleOk}
      onCancel={onCancel}
      confirmLoading={loading}
      width={640}
      destroyOnClose
    >
      <Form form={form} layout="vertical">
        <Form.Item
          name="content"
          label="题目内容"
          rules={[{ required: true, message: '请输入题目内容' }]}
        >
          <Input.TextArea rows={4} placeholder="请输入题目内容" />
        </Form.Item>

        <Form.Item
          name="type"
          label="题目类型"
          rules={[{ required: true, message: '请选择题目类型' }]}
        >
          <Select placeholder="选择题目类型">
            <Select.Option value="TECHNICAL">
              <Tag color="blue">技术题</Tag> - 考察专业技能
            </Select.Option>
            <Select.Option value="BEHAVIORAL">
              <Tag color="green">行为题</Tag> - 考察过往经历
            </Select.Option>
            <Select.Option value="SITUATIONAL">
              <Tag color="orange">情景题</Tag> - 考察应变能力
            </Select.Option>
          </Select>
        </Form.Item>

        <Form.Item name="difficulty" label="难度">
          <Rate />
        </Form.Item>

        <Form.Item name="category" label="分类">
          <Input placeholder="如：算法、系统设计、项目经验" />
        </Form.Item>

        <Form.Item
          name="followUps"
          label="预设追问"
          tooltip="AI 可根据这些追问深入提问"
        >
          <Select mode="tags" placeholder="输入追问并回车添加" tokenSeparators={[',']} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default QuestionModal;
