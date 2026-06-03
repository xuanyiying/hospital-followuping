import { useState } from 'react';
import { Card, Tabs, Table, Button, Form, Input, Select, Modal, Tag, Space, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';

interface BatchTask {
  id: number;
  type: string;
  target: string;
  content: string;
  status: string;
  sendMethod: string;
  scheduledAt?: string;
  createdAt: string;
}

const BatchManagement = () => {
  const [tasks, setTasks] = useState<BatchTask[]>(JSON.parse(localStorage.getItem('batchTasks') || '[]'));
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const handleCreate = () => {
    form.resetFields();
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const newTask: BatchTask = {
        id: Date.now(),
        type: values.type,
        target: values.target || '全院患者',
        content: values.content,
        status: 'PENDING',
        sendMethod: values.sendMethod,
        scheduledAt: values.scheduledAt,
        createdAt: new Date().toISOString(),
      };
      const updated = [newTask, ...tasks];
      setTasks(updated);
      localStorage.setItem('batchTasks', JSON.stringify(updated));
      message.success('群发任务创建成功');
      setModalOpen(false);
    } catch (error: any) {
      if (error?.errorFields) return;
      message.error('创建失败');
    }
  };

  const handleDelete = (id: number) => {
    const updated = tasks.filter(t => t.id !== id);
    setTasks(updated);
    localStorage.setItem('batchTasks', JSON.stringify(updated));
    message.success('删除成功');
  };

  const typeMap: Record<string, { color: string; text: string }> = {
    SMS: { color: 'blue', text: '短信群发' },
    EDUCATION: { color: 'green', text: '宣教群发' },
    FORM: { color: 'orange', text: '表单群发' },
    FESTIVAL: { color: 'purple', text: '节日关怀' },
  };

  const statusMap: Record<string, { color: string; text: string }> = {
    PENDING: { color: 'orange', text: '待发送' },
    SENDING: { color: 'blue', text: '发送中' },
    COMPLETED: { color: 'green', text: '已完成' },
    FAILED: { color: 'red', text: '失败' },
  };

  const columns = [
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (v: string) => {
        const m = typeMap[v];
        return m ? <Tag color={m.color}>{m.text}</Tag> : v;
      },
    },
    { title: '目标', dataIndex: 'target', key: 'target', width: 150 },
    { title: '内容', dataIndex: 'content', key: 'content', ellipsis: true },
    { title: '发送方式', dataIndex: 'sendMethod', key: 'sendMethod', width: 100, render: (v: string) => v || '-' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (v: string) => {
        const m = statusMap[v];
        return m ? <Tag color={m.color}>{m.text}</Tag> : v;
      },
    },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 170, render: (v: string) => new Date(v).toLocaleString() },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_: any, record: BatchTask) => (
        <Button type="link" size="small" danger onClick={() => handleDelete(record.id)}>删除</Button>
      ),
    },
  ];

  const tabItems = [
    {
      key: 'all',
      label: `全部 (${tasks.length})`,
      children: <Table rowKey="id" columns={columns} dataSource={tasks} pagination={{ pageSize: 10 }} />,
    },
    ...Object.entries(typeMap).map(([key, value]) => ({
      key,
      label: `${value.text} (${tasks.filter(t => t.type === key).length})`,
      children: <Table rowKey="id" columns={columns} dataSource={tasks.filter(t => t.type === key)} pagination={{ pageSize: 10 }} />,
    })),
  ];

  return (
    <Card title="群发管理">
      <Space style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>新建群发</Button>
      </Space>

      <Tabs items={tabItems} />

      <Modal title="新建群发任务" open={modalOpen} onOk={handleSubmit} onCancel={() => setModalOpen(false)} width={640} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="type" label="群发类型" rules={[{ required: true, message: '请选择类型' }]}>
            <Select options={Object.entries(typeMap).map(([k, v]) => ({ value: k, label: v.text }))} />
          </Form.Item>
          <Form.Item name="target" label="目标人群">
            <Select placeholder="请选择目标人群" allowClear options={[
              { value: '全院患者', label: '全院患者' },
              { value: '高血压患者组', label: '高血压患者组' },
              { value: '术后康复组', label: '术后康复组' },
              { value: '孕产妇保健组', label: '孕产妇保健组' },
            ]} />
          </Form.Item>
          <Form.Item name="sendMethod" label="发送方式">
            <Select options={[
              { value: 'SMS', label: '短信' },
              { value: 'WECHAT', label: '微信' },
            ]} />
          </Form.Item>
          <Form.Item name="content" label="群发内容" rules={[{ required: true, message: '请输入内容' }]}>
            <Input.TextArea rows={4} placeholder="请输入群发内容" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default BatchManagement;