import { useState, useCallback, useEffect, useRef } from 'react';
import { Table, Tag, Button, Space, Popconfirm, message, Rate, Empty, InputNumber, Tooltip, Progress } from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined, RobotOutlined, ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import type { Question, QuestionType } from '../types';
import { questionApi } from '../api/question';
import QuestionModal from './QuestionModal';

interface Props {
  positionId: number;
  questions: Question[];
  loading: boolean;
  onRefresh: () => void;
}

const typeMap: Record<QuestionType, { color: string; text: string }> = {
  TECHNICAL: { color: 'blue', text: '技术题' },
  BEHAVIORAL: { color: 'green', text: '行为题' },
  SITUATIONAL: { color: 'orange', text: '情景题' },
};

const QuestionList = ({ positionId, questions, loading, onRefresh }: Props) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generateCount, setGenerateCount] = useState(5);
  const pollingRef = useRef<number | null>(null);

  // 清理轮询
  useEffect(() => {
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, []);

  const handleAdd = () => {
    setEditingQuestion(null);
    setModalVisible(true);
  };

  const handleEdit = (question: Question) => {
    setEditingQuestion(question);
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await questionApi.delete(id);
      message.success('删除成功');
      onRefresh();
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err.message || '删除失败');
    }
  };

  const handleSubmit = async (values: {
    content: string;
    type: QuestionType;
    difficulty: number;
    category?: string;
    followUps?: string[];
  }) => {
    setSubmitting(true);
    try {
      if (editingQuestion) {
        await questionApi.update(editingQuestion.id, values);
        message.success('更新成功');
      } else {
        await questionApi.create(positionId, values);
        message.success('创建成功');
      }
      setModalVisible(false);
      onRefresh();
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err.message || '操作失败');
    } finally {
      setSubmitting(false);
    }
  };

  // 轮询检查生成状态
  const pollGenerateStatus = useCallback(() => {
    pollingRef.current = window.setInterval(async () => {
      try {
        const result = await questionApi.getGenerateStatus(positionId);
        
        if (result.status === 'completed') {
          // 生成完成
          if (pollingRef.current) {
            clearInterval(pollingRef.current);
            pollingRef.current = null;
          }
          setGenerating(false);
          message.success('AI 生成题目完成');
          onRefresh();
        } else if (result.status === 'failed') {
          // 生成失败
          if (pollingRef.current) {
            clearInterval(pollingRef.current);
            pollingRef.current = null;
          }
          setGenerating(false);
          message.error(result.error || 'AI 生成失败');
        }
        // processing 状态继续轮询
      } catch (error) {
        console.error('轮询状态失败:', error);
      }
    }, 2000); // 每2秒轮询一次
  }, [positionId, onRefresh]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const result = await questionApi.generate(positionId, generateCount);
      
      if (result.status === 'processing') {
        // 开始轮询
        pollGenerateStatus();
      }
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err.message || 'AI 生成失败');
      setGenerating(false);
    }
  };

  const handleMove = useCallback(async (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= questions.length) return;

    const newQuestions = [...questions];
    [newQuestions[index], newQuestions[newIndex]] = [newQuestions[newIndex], newQuestions[index]];
    const questionIds = newQuestions.map(q => q.id);

    try {
      await questionApi.reorder(positionId, questionIds);
      onRefresh();
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err.message || '排序失败');
    }
  }, [questions, positionId, onRefresh]);

  const columns = [
    {
      title: '序号',
      width: 60,
      render: (_: unknown, __: Question, index: number) => index + 1,
    },
    {
      title: '题目内容',
      dataIndex: 'content',
      ellipsis: true,
    },
    {
      title: '类型',
      dataIndex: 'type',
      width: 100,
      render: (type: QuestionType) => (
        <Tag color={typeMap[type].color}>{typeMap[type].text}</Tag>
      ),
    },
    {
      title: '难度',
      dataIndex: 'difficulty',
      width: 140,
      render: (difficulty: number) => <Rate disabled value={difficulty} />,
    },
    {
      title: '分类',
      dataIndex: 'category',
      width: 100,
      render: (category: string) => category || '-',
    },
    {
      title: '排序',
      width: 80,
      render: (_: unknown, __: Question, index: number) => (
        <Space size={4}>
          <Tooltip title="上移">
            <Button
              type="text"
              size="small"
              icon={<ArrowUpOutlined />}
              disabled={index === 0}
              onClick={() => handleMove(index, 'up')}
            />
          </Tooltip>
          <Tooltip title="下移">
            <Button
              type="text"
              size="small"
              icon={<ArrowDownOutlined />}
              disabled={index === questions.length - 1}
              onClick={() => handleMove(index, 'down')}
            />
          </Tooltip>
        </Space>
      ),
    },
    {
      title: '操作',
      width: 120,
      render: (_: unknown, record: Question) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm title="确认删除此题目？" onConfirm={() => handleDelete(record.id)} okText="确认" cancelText="取消">
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // AI 生成中显示进度
  if (generating) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <RobotOutlined style={{ fontSize: 48, color: '#1890ff', marginBottom: 16 }} />
        <div style={{ marginBottom: 16, fontSize: 16 }}>AI 正在根据岗位描述生成面试题...</div>
        <Progress percent={99} status="active" style={{ maxWidth: 300, margin: '0 auto' }} showInfo={false} />
        <div style={{ marginTop: 8, color: '#999' }}>预计需要 10-30 秒，请耐心等待</div>
      </div>
    );
  }

  // 未生成题目时显示 AI 生成界面
  if (questions.length === 0 && !loading) {
    return (
      <Empty
        image={Empty.PRESENTED_IMAGE_SIMPLE}
        description="暂无题目，使用 AI 自动生成面试题"
      >
        <Space>
          <span>生成数量：</span>
          <InputNumber min={1} max={20} value={generateCount} onChange={(v) => setGenerateCount(v || 5)} />
          <Button
            type="primary"
            icon={<RobotOutlined />}
            loading={generating}
            onClick={handleGenerate}
          >
            AI 生成题目
          </Button>
        </Space>
      </Empty>
    );
  }

  return (
    <>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 16, fontWeight: 500 }}>题目列表 ({questions.length})</span>
        <Space>
          <InputNumber min={1} max={20} value={generateCount} onChange={(v) => setGenerateCount(v || 5)} style={{ width: 80 }} />
          <Button icon={<RobotOutlined />} loading={generating} onClick={handleGenerate}>
            追加生成
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            手动添加
          </Button>
        </Space>
      </div>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={questions}
        loading={loading}
        pagination={false}
        size="middle"
      />
      <QuestionModal
        visible={modalVisible}
        question={editingQuestion}
        loading={submitting}
        onCancel={() => setModalVisible(false)}
        onSubmit={handleSubmit}
      />
    </>
  );
};

export default QuestionList;
