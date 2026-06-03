import { useState, useEffect } from 'react';
import { Table, Button, Tag, Space, Modal, Input, Form, Card, message } from 'antd';
import { WarningOutlined } from '@ant-design/icons';
import { followUpTaskApi } from '../api/followup';
import { FollowUpStatusMap } from '../types';
import type { FollowUpTask } from '../types';

const AbnormalTaskList = () => {
  const [tasks, setTasks] = useState<FollowUpTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [currentTask, setCurrentTask] = useState<FollowUpTask | null>(null);
  const [form] = Form.useForm();

  const fetchAbnormalTasks = async () => {
    setLoading(true);
    try {
      const res = await followUpTaskApi.listAbnormal();
      if (res.success && res.data) setTasks(res.data);
    } catch {
      message.error('获取异常任务失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAbnormalTasks(); }, []);

  const handleProcess = (record: FollowUpTask) => {
    setCurrentTask(record);
    form.resetFields();
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (!currentTask) return;
      await followUpTaskApi.markAbnormal(currentTask.id, { reason: values.reason });
      message.success('异常处理已提交');
      setModalOpen(false);
      fetchAbnormalTasks();
    } catch (error: any) {
      if (error?.errorFields) return;
      message.error('处理失败');
    }
  };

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
      title: '异常原因',
      dataIndex: 'abnormalReason',
      key: 'abnormalReason',
      render: (v: string) => v ? <Tag color="red" icon={<WarningOutlined />}>{v}</Tag> : <Tag color="orange">未标记原因</Tag>,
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
      title: '计划日期',
      dataIndex: 'scheduledDate',
      key: 'scheduledDate',
      render: (v: string) => v?.split('T')[0],
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: FollowUpTask) => (
        <Button type="link" size="small" onClick={() => handleProcess(record)}>处理异常</Button>
      ),
    },
  ];

  return (
    <Card title={<Space><WarningOutlined style={{ color: '#faad14' }} />异常任务处理</Space>}>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={tasks}
        loading={loading}
        pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条异常任务` }}
      />

      <Modal title="异常任务处理" open={modalOpen} onOk={handleSubmit} onCancel={() => setModalOpen(false)} destroyOnClose>
        {currentTask && (
          <div style={{ marginBottom: 16 }}>
            <p><strong>患者：</strong>{currentTask.patient?.name}</p>
            <p><strong>计划：</strong>{currentTask.plan?.name}</p>
            <p><strong>异常原因：</strong>{currentTask.abnormalReason || '未标记'}</p>
          </div>
        )}
        <Form form={form} layout="vertical">
          <Form.Item name="reason" label="处理说明" rules={[{ required: true, message: '请输入处理说明' }]}>
            <Input.TextArea rows={4} placeholder="请输入异常处理说明" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default AbnormalTaskList;