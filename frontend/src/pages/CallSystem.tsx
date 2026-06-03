import { useState, useEffect } from 'react';
import { Card, Row, Col, Button, Input, Table, Tag, Space, Modal, Form, Select, Tabs, message, Statistic } from 'antd';
import { PhoneOutlined, SearchOutlined, PlusOutlined, SoundOutlined } from '@ant-design/icons';
import { callRecordApi, callKnowledgeApi } from '../api/calls';
import { DirectionMap, CallTypeMap } from '../types';
import type { CallRecord, CallRecordCreateRequest, CallKnowledge, CallKnowledgeCreateRequest } from '../types';

const CallSystem = () => {
  const [records, setRecords] = useState<CallRecord[]>([]);
  const [knowledgeList, setKnowledgeList] = useState<CallKnowledge[]>([]);
  const [loading, setLoading] = useState(false);
  const [dialModalOpen, setDialModalOpen] = useState(false);
  const [incomingModalOpen, setIncomingModalOpen] = useState(false);
  const [knowledgeModalOpen, setKnowledgeModalOpen] = useState(false);
  const [editingKnowledge, setEditingKnowledge] = useState<CallKnowledge | null>(null);
  const [dialForm] = Form.useForm();
  const [knowledgeForm] = Form.useForm();
  const [searchText, setSearchText] = useState('');

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const res = await callRecordApi.list();
      if (res.success && res.data) setRecords(res.data);
    } catch {
      message.error('获取通话记录失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchKnowledge = async () => {
    try {
      const res = await callKnowledgeApi.list();
      if (res.success && res.data) setKnowledgeList(res.data);
    } catch {
      // Knowledge list may not be available yet
    }
  };

  useEffect(() => {
    fetchRecords();
    fetchKnowledge();
  }, []);

  const handleDial = async () => {
    try {
      const values = await dialForm.validateFields();
      await callRecordApi.create({
        patientId: values.patientId,
        callType: values.callType || 'FOLLOW_UP',
        direction: 'OUTGOING',
        phone: values.phone,
        operator: values.operator,
        category: values.category,
      } as CallRecordCreateRequest);
      message.success('拨号成功，通话已记录');
      setDialModalOpen(false);
      dialForm.resetFields();
      fetchRecords();
    } catch (error: any) {
      if (error?.errorFields) return;
      message.error('拨号失败');
    }
  };

  const handleIncomingCall = async () => {
    try {
      const values = await dialForm.validateFields();
      await callRecordApi.create({
        patientId: values.patientId,
        callType: values.callType || 'CONSULTATION',
        direction: 'INCOMING',
        phone: values.phone,
        category: values.category,
      } as CallRecordCreateRequest);
      message.success('来电已记录');
      setIncomingModalOpen(false);
      dialForm.resetFields();
      fetchRecords();
    } catch (error: any) {
      if (error?.errorFields) return;
      message.error('记录失败');
    }
  };

  const handleKnowledgeSubmit = async () => {
    try {
      const values = await knowledgeForm.validateFields();
      if (editingKnowledge) {
        await callKnowledgeApi.update(editingKnowledge.id, values);
        message.success('更新成功');
      } else {
        await callKnowledgeApi.create(values as CallKnowledgeCreateRequest);
        message.success('创建成功');
      }
      setKnowledgeModalOpen(false);
      fetchKnowledge();
    } catch (error: any) {
      if (error?.errorFields) return;
      message.error('保存失败');
    }
  };

  const handleDeleteKnowledge = async (id: number) => {
    try {
      await callKnowledgeApi.remove(id);
      message.success('删除成功');
      fetchKnowledge();
    } catch {
      message.error('删除失败');
    }
  };

  const recordColumns = [
    {
      title: '方向',
      dataIndex: 'direction',
      key: 'direction',
      width: 80,
      render: (v: string) => {
        const m = DirectionMap[v];
        return m ? <Tag color={m.color}>{m.text}</Tag> : v;
      },
    },
    {
      title: '类型',
      dataIndex: 'callType',
      key: 'callType',
      width: 80,
      render: (v: string) => CallTypeMap[v] || v,
    },
    { title: '患者', dataIndex: ['patient', 'name'], key: 'patientName', render: (v: string) => v || '-' },
    { title: '电话号码', dataIndex: 'phone', key: 'phone', width: 130 },
    {
      title: '时长(秒)',
      dataIndex: 'duration',
      key: 'duration',
      width: 90,
      render: (v: number) => v ? `${Math.floor(v / 60)}分${v % 60}秒` : '-',
    },
    { title: '分类', dataIndex: 'category', key: 'category', width: 80, render: (v: string) => v ? <Tag>{v}</Tag> : '-' },
    { title: '操作人', dataIndex: 'operator', key: 'operator', width: 80, render: (v: string) => v || '-' },
    { title: '备注', dataIndex: 'notes', key: 'notes', ellipsis: true, render: (v: string) => v || '-' },
    {
      title: '录音',
      dataIndex: 'recordingUrl',
      key: 'recordingUrl',
      width: 70,
      render: (v: string) => v ? <Button type="link" size="small" icon={<SoundOutlined />} /> : '-',
    },
    { title: '时间', dataIndex: 'createdAt', key: 'createdAt', width: 170, render: (v: string) => new Date(v).toLocaleString() },
  ];

  const knowledgeColumns = [
    { title: '标题', dataIndex: 'title', key: 'title' },
    { title: '分类', dataIndex: 'category', key: 'category', width: 100, render: (v: string) => v ? <Tag>{v}</Tag> : '-' },
    { title: '关键词', dataIndex: 'keywords', key: 'keywords', width: 150, render: (v: string) => v || '-' },
    {
      title: '状态',
      dataIndex: 'enabled',
      key: 'enabled',
      width: 80,
      render: (v: boolean) => v ? <Tag color="green">启用</Tag> : <Tag color="gray">禁用</Tag>,
    },
    {
      title: '操作',
      key: 'action',
      width: 140,
      render: (_: any, record: CallKnowledge) => (
        <Space>
          <Button type="link" size="small" onClick={() => { setEditingKnowledge(record); knowledgeForm.setFieldsValue(record); setKnowledgeModalOpen(true); }}>编辑</Button>
          <Button type="link" size="small" danger onClick={() => handleDeleteKnowledge(record.id)}>删除</Button>
        </Space>
      ),
    },
  ];

  const outgoingCount = records.filter(r => r.direction === 'OUTGOING').length;
  const incomingCount = records.filter(r => r.direction === 'INCOMING').length;

  const tabItems = [
    {
      key: 'call',
      label: '通话管理',
      children: (
        <div>
          <Row gutter={16} style={{ marginBottom: 16 }}>
            <Col span={8}>
              <Card>
                <Statistic title="去电数" value={outgoingCount} prefix={<PhoneOutlined />} valueStyle={{ color: '#1890ff' }} />
              </Card>
            </Col>
            <Col span={8}>
              <Card>
                <Statistic title="来电数" value={incomingCount} prefix={<PhoneOutlined rotate={180} />} valueStyle={{ color: '#52c41a' }} />
              </Card>
            </Col>
            <Col span={8}>
              <Card>
                <Statistic title="总通话" value={records.length} />
              </Card>
            </Col>
          </Row>
          <Space style={{ marginBottom: 16 }}>
            <Button type="primary" icon={<PhoneOutlined />} onClick={() => { dialForm.resetFields(); setDialModalOpen(true); }}>一键拨号</Button>
            <Button icon={<PhoneOutlined rotate={180} />} onClick={() => { dialForm.resetFields(); setIncomingModalOpen(true); }}>来电记录</Button>
          </Space>
          <Table rowKey="id" columns={recordColumns} dataSource={records.filter(r => !searchText || r.phone?.includes(searchText) || r.patient?.name?.includes(searchText))} loading={loading} pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} />
        </div>
      ),
    },
    {
      key: 'knowledge',
      label: '知识库',
      children: (
        <div>
          <Space style={{ marginBottom: 16 }}>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingKnowledge(null); knowledgeForm.resetFields(); setKnowledgeModalOpen(true); }}>新建知识</Button>
          </Space>
          <Table rowKey="id" columns={knowledgeColumns} dataSource={knowledgeList} pagination={{ pageSize: 10 }} />
        </div>
      ),
    },
  ];

  return (
    <Card>
      <Row gutter={16} align="middle" style={{ marginBottom: 16 }}>
        <Col flex="auto">
          <Input placeholder="搜索电话号码/患者" prefix={<SearchOutlined />} value={searchText} onChange={e => setSearchText(e.target.value)} style={{ width: 280 }} allowClear />
        </Col>
      </Row>

      <Tabs items={tabItems} />

      <Modal title="一键拨号" open={dialModalOpen} onOk={handleDial} onCancel={() => setDialModalOpen(false)} destroyOnClose>
        <Form form={dialForm} layout="vertical">
          <Form.Item name="phone" label="电话号码" rules={[{ required: true, message: '请输入电话号码' }]}>
            <Input placeholder="请输入电话号码" prefix={<PhoneOutlined />} />
          </Form.Item>
          <Form.Item name="callType" label="通话类型" initialValue="FOLLOW_UP">
            <Select options={Object.entries(CallTypeMap).map(([k, v]) => ({ value: k, label: v }))} />
          </Form.Item>
          <Form.Item name="category" label="来电分类">
            <Select placeholder="请选择分类" allowClear options={[
              { value: '随访', label: '随访' },
              { value: '咨询', label: '咨询' },
              { value: '投诉', label: '投诉' },
              { value: '回访', label: '回访' },
            ]} />
          </Form.Item>
          <Form.Item name="operator" label="操作人">
            <Input placeholder="请输入操作人" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal title="来电记录" open={incomingModalOpen} onOk={handleIncomingCall} onCancel={() => setIncomingModalOpen(false)} destroyOnClose>
        <Form form={dialForm} layout="vertical">
          <Form.Item name="phone" label="来电号码" rules={[{ required: true, message: '请输入来电号码' }]}>
            <Input placeholder="请输入来电号码" prefix={<PhoneOutlined rotate={180} />} />
          </Form.Item>
          <Form.Item name="callType" label="通话类型" initialValue="CONSULTATION">
            <Select options={Object.entries(CallTypeMap).map(([k, v]) => ({ value: k, label: v }))} />
          </Form.Item>
          <Form.Item name="category" label="来电分类">
            <Select placeholder="请选择分类" allowClear options={[
              { value: '随访', label: '随访' },
              { value: '咨询', label: '咨询' },
              { value: '投诉', label: '投诉' },
            ]} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal title={editingKnowledge ? '编辑知识' : '新建知识'} open={knowledgeModalOpen} onOk={handleKnowledgeSubmit} onCancel={() => setKnowledgeModalOpen(false)} width={640} destroyOnClose>
        <Form form={knowledgeForm} layout="vertical">
          <Form.Item name="title" label="标题" rules={[{ required: true, message: '请输入标题' }]}>
            <Input placeholder="请输入知识标题" />
          </Form.Item>
          <Form.Item name="category" label="分类">
            <Select placeholder="请选择分类" allowClear options={[
              { value: '科室介绍', label: '科室介绍' },
              { value: '常见问题', label: '常见问题' },
              { value: '用药指导', label: '用药指导' },
              { value: '康复指导', label: '康复指导' },
            ]} />
          </Form.Item>
          <Form.Item name="keywords" label="关键词">
            <Input placeholder="多个关键词用逗号分隔" />
          </Form.Item>
          <Form.Item name="content" label="内容" rules={[{ required: true, message: '请输入内容' }]}>
            <Input.TextArea rows={6} placeholder="请输入知识内容" />
          </Form.Item>
          <Form.Item name="enabled" label="启用" valuePropName="checked" initialValue={true}>
            <Select options={[{ value: true, label: '启用' }, { value: false, label: '禁用' }]} />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default CallSystem;