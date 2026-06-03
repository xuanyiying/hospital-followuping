import { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, Tabs, Input, Card, Row, Col, Modal, Form, Select, message } from 'antd';
import { SearchOutlined, ReloadOutlined, PhoneOutlined } from '@ant-design/icons';
import { surveyTaskApi } from '../api/surveys';
import { FollowUpStatusMap, FollowUpResultMap } from '../types';
import type { SurveyTask } from '../types';

const SurveyTaskList = () => {
  const [tasks, setTasks] = useState<SurveyTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [activeTab, setActiveTab] = useState('PENDING');
  const [executeModalOpen, setExecuteModalOpen] = useState(false);
  const [currentTask, setCurrentTask] = useState<SurveyTask | null>(null);
  const [form] = Form.useForm();

  const fetchTasks = async (status?: string) => {
    setLoading(true);
    try {
      const res = await surveyTaskApi.list({ status });
      if (res.success && res.data) setTasks(res.data);
    } catch {
      message.error('获取调查任务失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTasks(activeTab === 'ALL' ? undefined : activeTab); }, [activeTab]);

  const handleExecute = (record: SurveyTask) => {
    setCurrentTask(record);
    form.resetFields();
    setExecuteModalOpen(true);
  };

  const handleExecuteSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (!currentTask) return;
      await surveyTaskApi.execute(currentTask.id, {
        result: values.result,
        notes: values.notes,
        operator: values.operator,
      });
      message.success('调查执行成功');
      setExecuteModalOpen(false);
      fetchTasks(activeTab === 'ALL' ? undefined : activeTab);
    } catch (error: any) {
      if (error?.errorFields) return;
      message.error('执行失败');
    }
  };

  const filteredTasks = tasks.filter(t => {
    const matchSearch = !searchText ||
      t.patient?.name?.includes(searchText) ||
      t.patient?.phone?.includes(searchText);
    return matchSearch;
  });

  const columns = [
    { title: '患者姓名', dataIndex: ['patient', 'name'], key: 'patientName', render: (v: string) => v || '-' },
    { title: '联系电话', dataIndex: ['patient', 'phone'], key: 'patientPhone', render: (v: string) => v || '-' },
    { title: '调查计划', dataIndex: ['plan', 'name'], key: 'planName', render: (v: string) => v || '-' },
    { title: '计划日期', dataIndex: 'scheduledDate', key: 'scheduledDate', render: (v: string) => v?.split('T')[0] },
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
    { title: '调查人', dataIndex: 'operator', key: 'operator', render: (v: string) => v || '-' },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: SurveyTask) => (
        <Space>
          {record.status === 'PENDING' && (
            <Button type="link" size="small" icon={<PhoneOutlined />} onClick={() => handleExecute(record)}>执行调查</Button>
          )}
          {record.abnormal && <Tag color="red">异常</Tag>}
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
          <Button icon={<ReloadOutlined />} onClick={() => fetchTasks(activeTab === 'ALL' ? undefined : activeTab)}>刷新</Button>
        </Col>
      </Row>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={[
          { key: 'PENDING', label: `待调查 (${pendingCount})` },
          { key: 'COMPLETED', label: `已完成 (${completedCount})` },
          { key: 'ALL', label: `全部 (${tasks.length})` },
        ]}
      />

      <Table rowKey="id" columns={columns} dataSource={filteredTasks} loading={loading} pagination={{ pageSize: 10 }} />

      <Modal title="执行满意度调查" open={executeModalOpen} onOk={handleExecuteSubmit} onCancel={() => setExecuteModalOpen(false)} destroyOnClose>
        {currentTask && (
          <div style={{ marginBottom: 16 }}>
            <p><strong>患者：</strong>{currentTask.patient?.name}</p>
            <p><strong>计划：</strong>{currentTask.plan?.name}</p>
          </div>
        )}
        <Form form={form} layout="vertical">
          <Form.Item name="operator" label="调查人" rules={[{ required: true, message: '请输入调查人' }]}>
            <Input placeholder="请输入调查人姓名" />
          </Form.Item>
          <Form.Item name="result" label="调查结果" rules={[{ required: true, message: '请选择结果' }]}>
            <Select placeholder="请选择" options={Object.entries(FollowUpResultMap).map(([k, v]) => ({ value: k, label: v.text }))} />
          </Form.Item>
          <Form.Item name="notes" label="调查记录">
            <Input.TextArea rows={4} placeholder="请记录调查详情" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default SurveyTaskList;