import { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, Card, Row, Col, Select, Input, Popconfirm, message } from 'antd';
import { PlusOutlined, SearchOutlined, EyeOutlined, ReloadOutlined } from '@ant-design/icons';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { formApi } from '../api/forms';
import { FormTypeMap } from '../types';
import type { FormTemplate } from '../types';

const FormTemplateList = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [forms, setForms] = useState<FormTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [typeFilter, setTypeFilter] = useState<string | undefined>(searchParams.get('type') || undefined);

  const fetchForms = async () => {
    setLoading(true);
    try {
      const res = await formApi.list(typeFilter);
      if (res.success && res.data) setForms(res.data);
    } catch {
      message.error('获取表单列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchForms(); }, [typeFilter]);

  const handleDelete = async (id: number) => {
    try {
      await formApi.remove(id);
      message.success('删除成功');
      fetchForms();
    } catch {
      message.error('删除失败');
    }
  };

  const filteredForms = forms.filter(f => {
    const matchSearch = !searchText || f.name?.includes(searchText);
    return matchSearch;
  });

  const columns = [
    { title: '表单名称', dataIndex: 'name', key: 'name' },
    {
      title: '表单类型',
      dataIndex: 'formType',
      key: 'formType',
      width: 120,
      render: (v: string) => {
        const m = FormTypeMap[v];
        return m ? <Tag color={v === 'FOLLOW_UP' ? 'blue' : 'green'}>{m}</Tag> : v;
      },
    },
    { title: '题目数', key: 'questionCount', width: 80, render: (_: any, r: FormTemplate) => r.questions?.length || 0 },
    {
      title: '评分模式',
      dataIndex: 'scoringEnabled',
      key: 'scoringEnabled',
      width: 100,
      render: (v: boolean) => v ? <Tag color="orange">启用</Tag> : '-',
    },
    {
      title: '总分',
      dataIndex: 'totalScore',
      key: 'totalScore',
      width: 80,
      render: (v: number) => v || '-',
    },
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
      width: 200,
      render: (_: any, record: FormTemplate) => (
        <Space>
          <Button type="link" size="small" onClick={() => navigate(`/forms/${record.id}/edit`)}>编辑</Button>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => navigate(`/forms/${record.id}/preview`)}>预览</Button>
          <Popconfirm title="确认删除该表单？" onConfirm={() => handleDelete(record.id)} okText="确认" cancelText="取消">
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
            <Space wrap>
              <Input placeholder="搜索表单名称" prefix={<SearchOutlined />} value={searchText} onChange={e => setSearchText(e.target.value)} style={{ width: 240 }} allowClear />
              <Select placeholder="表单类型" value={typeFilter} onChange={setTypeFilter} allowClear style={{ width: 150 }}
                options={Object.entries(FormTypeMap).map(([k, v]) => ({ value: k, label: v }))} />
            </Space>
          </Col>
          <Col>
            <Space>
              <Button icon={<ReloadOutlined />} onClick={fetchForms}>刷新</Button>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/forms/new')}>新建表单</Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Table rowKey="id" columns={columns} dataSource={filteredForms} loading={loading} pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} />
    </div>
  );
};

export default FormTemplateList;