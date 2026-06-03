import { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, Form, Input, Select, Tag, Popconfirm, Card, Row, Col, Switch, message } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { diseaseApi } from '../api/diseases';
import type { Disease, DiseaseCreateRequest } from '../types';

const DiseaseManagement = () => {
  const [diseases, setDiseases] = useState<Disease[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDisease, setEditingDisease] = useState<Disease | null>(null);
  const [form] = Form.useForm();

  const fetchDiseases = async () => {
    setLoading(true);
    try {
      const res = await diseaseApi.list();
      if (res.success && res.data) setDiseases(res.data);
    } catch {
      message.error('获取病种列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDiseases(); }, []);

  const handleCreate = () => {
    setEditingDisease(null);
    form.resetFields();
    setModalOpen(true);
  };

  const handleEdit = (record: Disease) => {
    setEditingDisease(record);
    form.setFieldsValue(record);
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await diseaseApi.remove(id);
      message.success('删除成功');
      fetchDiseases();
    } catch {
      message.error('删除失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingDisease) {
        await diseaseApi.update(editingDisease.id, values as Partial<DiseaseCreateRequest>);
        message.success('更新成功');
      } else {
        await diseaseApi.create(values as DiseaseCreateRequest);
        message.success('创建成功');
      }
      setModalOpen(false);
      fetchDiseases();
    } catch (error: any) {
      if (error?.errorFields) return;
      message.error(editingDisease ? '更新失败' : '创建失败');
    }
  };

  const columns = [
    { title: '病种名称', dataIndex: 'name', key: 'name' },
    { title: '所属科室', dataIndex: 'department', key: 'department', render: (v: string) => v || '-' },
    {
      title: '随访方式',
      dataIndex: 'followUpMethod',
      key: 'followUpMethod',
      render: (v: string) => v || '-',
    },
    {
      title: '随访频率(天)',
      dataIndex: 'frequencyDays',
      key: 'frequencyDays',
      render: (v: number) => v ? `${v}天` : '-',
    },
    {
      title: '状态',
      dataIndex: 'enabled',
      key: 'enabled',
      render: (v: boolean) => v ? <Tag color="green">启用</Tag> : <Tag color="gray">禁用</Tag>,
    },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true, render: (v: string) => v || '-' },
    {
      title: '操作',
      key: 'action',
      width: 140,
      render: (_: any, record: Disease) => (
        <Space>
          <Button type="link" size="small" onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确认删除该病种？" onConfirm={() => handleDelete(record.id)} okText="确认" cancelText="取消">
            <Button type="link" size="small" danger>删除</Button>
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
              <Button icon={<ReloadOutlined />} onClick={fetchDiseases}>刷新</Button>
              <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>新增病种</Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Table rowKey="id" columns={columns} dataSource={diseases} loading={loading} pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} />

      <Modal title={editingDisease ? '编辑病种' : '新增病种'} open={modalOpen} onOk={handleSubmit} onCancel={() => setModalOpen(false)} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="病种名称" rules={[{ required: true, message: '请输入病种名称' }]}>
            <Input placeholder="请输入病种名称" />
          </Form.Item>
          <Form.Item name="department" label="所属科室">
            <Input placeholder="请输入科室" />
          </Form.Item>
          <Form.Item name="followUpMethod" label="随访方式">
            <Select placeholder="请选择" allowClear options={[
              { value: 'PHONE', label: '电话' },
              { value: 'SMS', label: '短信' },
              { value: 'WECHAT', label: '微信' },
              { value: 'VISIT', label: '上门' },
            ]} />
          </Form.Item>
          <Form.Item name="frequencyDays" label="随访频率(天)">
            <Input type="number" placeholder="如: 30" />
          </Form.Item>
          <Form.Item name="enabled" label="启用" valuePropName="checked" initialValue={true}>
            <Switch />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} placeholder="请输入描述" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default DiseaseManagement;
