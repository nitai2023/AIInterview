import { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, message, Popconfirm, Card, Input, Select } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { positionApi } from '../../api/position';
import type { Position, PositionStatus } from '../../types';
import type { ColumnsType } from 'antd/es/table';

const statusMap: Record<PositionStatus, { color: string; text: string }> = {
  DRAFT: { color: 'default', text: '草稿' },
  ACTIVE: { color: 'green', text: '招聘中' },
  CLOSED: { color: 'red', text: '已关闭' },
};

const PositionList = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [positions, setPositions] = useState<Position[]>([]);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  const fetchPositions = async () => {
    setLoading(true);
    try {
      const data = await positionApi.getAll();
      const parsed = data.map((p) => ({
        ...p,
        skills: typeof p.skills === 'string' ? JSON.parse(p.skills) : p.skills,
      }));
      setPositions(parsed);
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err.message || '获取岗位列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPositions();
  }, []);

  const filteredPositions = positions.filter((p) => {
    const matchSearch = !searchText || 
      p.title.toLowerCase().includes(searchText.toLowerCase()) ||
      p.department?.toLowerCase().includes(searchText.toLowerCase());
    const matchStatus = !statusFilter || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleDelete = async (id: number) => {
    try {
      await positionApi.delete(id);
      message.success('删除成功');
      fetchPositions();
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err.message || '删除失败');
    }
  };

  const columns: ColumnsType<Position> = [
    {
      title: '岗位名称',
      dataIndex: 'title',
      key: 'title',
      width: 200,
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department',
      width: 120,
      render: (text) => text || '-',
    },
    {
      title: '技能要求',
      dataIndex: 'skills',
      key: 'skills',
      width: 250,
      render: (skills: string[]) =>
        skills?.length ? (
          <Space wrap size={[4, 4]}>
            {skills.slice(0, 3).map((skill) => (
              <Tag key={skill} color="blue">{skill}</Tag>
            ))}
            {skills.length > 3 && <Tag>+{skills.length - 3}</Tag>}
          </Space>
        ) : '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: PositionStatus) => (
        <Tag color={statusMap[status].color}>{statusMap[status].text}</Tag>
      ),
    },
    {
      title: '题目数',
      dataIndex: ['_count', 'questions'],
      key: 'questions',
      width: 80,
      align: 'center',
      render: (val) => val ?? 0,
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (text) => new Date(text).toLocaleString('zh-CN'),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => navigate(`/dashboard/positions/${record.id}`)}>
            详情
          </Button>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => navigate(`/dashboard/positions/${record.id}/edit`)}>
            编辑
          </Button>
          <Popconfirm title="确定删除此岗位？" onConfirm={() => handleDelete(record.id)} okText="确定" cancelText="取消">
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card title="岗位管理" bordered={false}>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <Space wrap>
          <Input
            placeholder="搜索岗位/部门"
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 200 }}
            allowClear
          />
          <Select
            placeholder="状态"
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: 120 }}
            allowClear
          >
            <Select.Option value="">全部</Select.Option>
            <Select.Option value="DRAFT">草稿</Select.Option>
            <Select.Option value="ACTIVE">招聘中</Select.Option>
            <Select.Option value="CLOSED">已关闭</Select.Option>
          </Select>
        </Space>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/dashboard/positions/create')}>
          创建岗位
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={filteredPositions}
        rowKey="id"
        loading={loading}
        pagination={{ showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }}
      />
    </Card>
  );
};

export default PositionList;
