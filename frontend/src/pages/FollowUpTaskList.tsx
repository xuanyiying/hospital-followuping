import { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, Tabs, Input, Card, Row, Col, message } from 'antd';
import { SearchOutlined, ReloadOutlined, PhoneOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { followUpTaskApi } from '../api/followup';
import { FollowUpStatusMap, FollowUpResultMap } from '../types';
import type { FollowUpTask } from '../types';

const FollowUpTaskList = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<FollowUpTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | undefined>('PENDING');
  const [activeTab, setActiveTab] = useState('PENDING');

  const fetchTasks = async (params?: { status?: string; abnormal?: boolean }) => {
    setLoading(true);
    try {
      const res = await followUpTaskApi.list(params);
      if (res.success && res.data) setTasks(res.data);
    } catch {
      message.error('获取任务列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks({ status: statusFilter });
  }, [statusFilter]);

  const handleTabChange = (key: string) => {
    setActiveTab(key);
    setStatusFilter(key === 'ALL' ? undefined : key);
  };

  const filteredTasks = tasks.filter(t => {
    const matchSearch = !searchText ||
      t.patient?.name?.includes(searchText) ||
      t.patient?.phone?.includes(searchText) ||
      t.plan?.name?.includes(searchText);
    return matchSearch;
  });

  const columns = [
    {
      title: '患者姓名',
      dataIndex: ['patient', 'name'],
      key: 'patientName',
      render: (v: string) => v || '-',
    },
    {
      title: '联系电话',
      dataIndex: ['patient', 'phone'],
      key: 'patientPhone',
      render: (v: string) => v || '-',
    },
    {
      title: '随访计划',
      dataIndex: ['plan', 'name'],
      key: 'planName',
      render: (v: string) => v || '-',
    },
    {
      title: '计划日期',
      dataIndex: 'scheduledDate',
      key: 'scheduledDate',
      render: (v: string) => v?.split('T')[0],
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (v: string) => {
        const m = FollowUpStatusMap[v];
        return m ? <Tag color={m.color}>{m.text}</Tag> : v;
      },
    },
    {
      title: '结果',
      dataIndex: 'result',
      key: 'result',
      render: (v: string) => {
        if (!v) return '-';
        const m = FollowUpResultMap[v];
        return m ? <Tag color={m.color}>{m.text}</Tag> : v;
      },
    },
    {
      title: '随访人',
      dataIndex: 'operator',
      key: 'operator',
      render: (v: string) => v || '-',
    },
    {
      title: '异常',
      dataIndex: 'abnormal',
      key: 'abnormal',
      render: (v: boolean) => v ? <Tag color="red">异常</Tag> : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 140,
      render: (_: any, record: FollowUpTask) => (
        <Space>
          {record.status === 'PENDING' && (
            <Button type="link" size="small" icon={<PhoneOutlined />} onClick={() => navigate(`/followup-tasks/${record.id}/execute`)}>
              执行
            </Button>
          )}
          {record.abnormal && (
            <Button type="link" size="small" danger onClick={() => navigate('/abnormal-tasks')}>
              异常处理
            </Button>
          )}
        </Space>
      ),
    },
  ];

  const pendingCount = tasks.filter(t => t.status === 'PENDING').length;
  const completedCount = tasks.filter(t => t.status === 'COMPLETED').length;

  return (
    <Card>
      <Row gutter={16} align="middle" style={{ marginBottom: 16 }}>
        <Col flex="auto">
          <Input placeholder="搜索患者姓名/电话" prefix={<SearchOutlined />} value={searchText} onChange={e => setSearchText(e.target.value)} style={{ width: 280 }} allowClear />
        </Col>
        <Col>
          <Button icon={<ReloadOutlined />} onClick={() => fetchTasks({ status: statusFilter })}>刷新</Button>
        </Col>
      </Row>

      <Tabs
        activeKey={activeTab}
        onChange={handleTabChange}
        items={[
          { key: 'PENDING', label: `待随访 (${pendingCount})` },
          { key: 'COMPLETED', label: `已完成 (${completedCount})` },
          { key: 'ALL', label: `全部 (${tasks.length})` },
        ]}
      />

      <Table
        rowKey="id"
        columns={columns}
        dataSource={filteredTasks}
        loading={loading}
        pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }}
      />
    </Card>
  );
};

export default FollowUpTaskList;