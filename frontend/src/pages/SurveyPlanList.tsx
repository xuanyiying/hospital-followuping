import { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, Modal, Form, Input, Select, DatePicker, Popconfirm, Card, Row, Col, message } from 'antd';
import { PlusOutlined, SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { surveyPlanApi } from '../api/surveys';
import { MethodMap, PlanStatusMap } from '../types';
import type { SurveyPlan, SurveyPlanCreateRequest, SurveyPlanUpdateRequest } from '../types';

const SurveyPlanList = () => {
  const [plans, setPlans] = useState<SurveyPlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SurveyPlan | null>(null);
  const [searchText, setSearchText] = useState('');
  const [form] = Form.useForm();

  const fetchPlans = async () => {
    setLoading(true);
    try {
      const res = await surveyPlanApi.list();
      if (res.success && res.data) setPlans(res.data);
    } catch {
      message.error('获取调查计划失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPlans(); }, []);

  const handleCreate = () => {
    setEditingPlan(null);
    form.resetFields();
    setModalOpen(true);
  };

  const handleEdit = (record: SurveyPlan) => {
    setEditingPlan(record);
    form.setFieldsValue({
      ...record,
      startDate: dayjs(record.startDate),
      endDate: dayjs(record.endDate),
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await surveyPlanApi.remove(id);
      message.success('删除成功');
      fetchPlans();
    } catch {
      message.error('删除失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const data = {
        ...values,
        startDate: values.startDate?.format('YYYY-MM-DD') || values.startDate,
        endDate: values.endDate?.format('YYYY-MM-DD') || values.endDate,
      };
      if (editingPlan) {
        await surveyPlanApi.update(editingPlan.id, data as SurveyPlanUpdateRequest);
        message.success('更新成功');
      } else {
        await surveyPlanApi.create(data as SurveyPlanCreateRequest);
        message.success('创建成功');
      }
      setModalOpen(false);
      fetchPlans();
    } catch (error: any) {
      if (error?.errorFields) return;
      message.error(editingPlan ? '更新失败' : '创建失败');
    }
  };

  const filteredPlans = plans.filter(p => !searchText || p.name?.includes(searchText));

  const columns = [
    { title: '计划名称', dataIndex: 'name', key: 'name' },
    { title: '方式', dataIndex: 'method', key: 'method', width: 80, render: (v: string) => MethodMap[v] || v },
    { title: '开始日期', dataIndex: 'startDate', key: 'startDate', width: 120, render: (v: string) => v?.split('T')[0] },
    { title: '结束日期', dataIndex: 'endDate', key: 'endDate', width: 120, render: (v: string) => v?.split('T')[0] },
    { title: '科室', dataIndex: 'department', key: 'department', width: 100, render: (v: string) => v || '-' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (v: string) => {
        const m = PlanStatusMap[v];
        return m ? <Tag color={m.color}>{m.text}</Tag> : v;
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 160,
      render: (_: any, record: SurveyPlan) => (
        <Space>
          <Button type="link" size="small" onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确认删除？" onConfirm={() => handleDelete(record.id)} okText="确认" cancelText="取消">
            <Button type="link" size="small" danger>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16} align="middle">
          <Col flex="auto">
            <Input placeholder="搜索计划名称" prefix={<SearchOutlined />} value={searchText} onChange={e => setSearchText(e.target.value)} style={{ width: 280 }} allowClear />
          </Col>
          <Col>
            <Space>
              <Button icon={<ReloadOutlined />} onClick={fetchPlans}>刷新</Button>
              <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>新建调查计划</Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Table rowKey="id" columns={columns} dataSource={filteredPlans} loading={loading} pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} />

      <Modal title={editingPlan ? '编辑调查计划' : '新建调查计划'} open={modalOpen} onOk={handleSubmit} onCancel={() => setModalOpen(false)} width={640} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="计划名称" rules={[{ required: true, message: '请输入计划名称' }]}>
            <Input placeholder="请输入计划名称" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="method" label="调查方式" initialValue="PHONE">
                <Select options={Object.entries(MethodMap).map(([k, v]) => ({ value: k, label: v }))} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="department" label="科室">
                <Input placeholder="请输入科室" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="startDate" label="开始日期" rules={[{ required: true, message: '请选择开始日期' }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="endDate" label="结束日期" rules={[{ required: true, message: '请选择结束日期' }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} placeholder="请输入描述" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default SurveyPlanList;