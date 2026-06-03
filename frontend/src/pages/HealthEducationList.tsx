import { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, Card, Row, Col, Modal, Form, Input, Select, Popconfirm, message } from 'antd';
import { PlusOutlined, SendOutlined, ReloadOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { educationApi } from '../api/education';
import { SendMethodMap } from '../types';
import type { HealthEducation, HealthEducationCreateRequest, HealthEducationUpdateRequest, Patient } from '../types';
import { patientApi } from '../api/patients';

const HealthEducationList = () => {
  const [items, setItems] = useState<HealthEducation[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [sendModalOpen, setSendModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<HealthEducation | null>(null);
  const [sendTarget, setSendTarget] = useState<HealthEducation | null>(null);
  const [selectedPatientIds, setSelectedPatientIds] = useState<number[]>([]);
  const [form] = Form.useForm();

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await educationApi.list();
      if (res.success && res.data) setItems(res.data);
    } catch {
      message.error('获取宣教列表失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      const res = await patientApi.list();
      if (res.success && res.data) setPatients(res.data);
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    fetchItems();
    fetchPatients();
  }, []);

  const handleCreate = () => {
    setEditingItem(null);
    form.resetFields();
    setModalOpen(true);
  };

  const handleEdit = (record: HealthEducation) => {
    setEditingItem(record);
    form.setFieldsValue(record);
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await educationApi.remove(id);
      message.success('删除成功');
      fetchItems();
    } catch {
      message.error('删除失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingItem) {
        await educationApi.update(editingItem.id, values as HealthEducationUpdateRequest);
        message.success('更新成功');
      } else {
        await educationApi.create(values as HealthEducationCreateRequest);
        message.success('创建成功');
      }
      setModalOpen(false);
      fetchItems();
    } catch (error: any) {
      if (error?.errorFields) return;
      message.error(editingItem ? '更新失败' : '创建失败');
    }
  };

  const handleSend = (record: HealthEducation) => {
    setSendTarget(record);
    setSelectedPatientIds([]);
    setSendModalOpen(true);
  };

  const handleSendSubmit = async () => {
    if (!sendTarget || selectedPatientIds.length === 0) {
      message.warning('请选择目标患者');
      return;
    }
    try {
      await educationApi.send(sendTarget.id, selectedPatientIds);
      message.success('宣教发送成功');
      setSendModalOpen(false);
    } catch {
      message.error('发送失败');
    }
  };

  const columns = [
    { title: '宣教标题', dataIndex: 'title', key: 'title' },
    { title: '分类', dataIndex: 'category', key: 'category', width: 100, render: (v: string) => v ? <Tag>{v}</Tag> : '-' },
    { title: '发送方式', dataIndex: 'sendMethod', key: 'sendMethod', width: 100, render: (v: string) => SendMethodMap[v] || v },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (v: string) => {
        const map: Record<string, { color: string; text: string }> = {
          DRAFT: { color: 'default', text: '草稿' },
          PUBLISHED: { color: 'green', text: '已发布' },
        };
        const m = map[v];
        return m ? <Tag color={m.color}>{m.text}</Tag> : v;
      },
    },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 170, render: (v: string) => new Date(v).toLocaleString() },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_: any, record: HealthEducation) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Button type="link" size="small" icon={<SendOutlined />} onClick={() => handleSend(record)}>群发</Button>
          <Popconfirm title="确认删除？" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Row justify="space-between" align="middle">
          <Col />
          <Col>
            <Space>
              <Button icon={<ReloadOutlined />} onClick={fetchItems}>刷新</Button>
              <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>新建宣教</Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Table rowKey="id" columns={columns} dataSource={items} loading={loading} pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} />

      <Modal title={editingItem ? '编辑宣教' : '新建宣教'} open={modalOpen} onOk={handleSubmit} onCancel={() => setModalOpen(false)} width={640} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="title" label="宣教标题" rules={[{ required: true, message: '请输入标题' }]}>
            <Input placeholder="请输入宣教标题" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="category" label="分类">
                <Select placeholder="请选择分类" allowClear options={[
                  { value: '慢性病管理', label: '慢性病管理' },
                  { value: '术后康复', label: '术后康复' },
                  { value: '孕产妇保健', label: '孕产妇保健' },
                  { value: '健康常识', label: '健康常识' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="sendMethod" label="发送方式" initialValue="SMS">
                <Select options={Object.entries(SendMethodMap).map(([k, v]) => ({ value: k, label: v }))} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="content" label="宣教内容" rules={[{ required: true, message: '请输入内容' }]}>
            <Input.TextArea rows={6} placeholder="请输入宣教内容" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`群发宣教: ${sendTarget?.title || ''}`}
        open={sendModalOpen}
        onOk={handleSendSubmit}
        onCancel={() => setSendModalOpen(false)}
        width={500}
      >
        <p>选择目标患者：</p>
        <Select
          mode="multiple"
          placeholder="请选择患者"
          value={selectedPatientIds}
          onChange={setSelectedPatientIds}
          style={{ width: '100%' }}
          options={patients.map(p => ({ value: p.id, label: `${p.name} (${p.phone || '无电话'})` }))}
          maxTagCount={5}
        />
      </Modal>
    </div>
  );
};

export default HealthEducationList;