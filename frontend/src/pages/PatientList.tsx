import { useState, useEffect } from 'react';
import { Table, Button, Input, Space, Modal, Form, Select, message, Tag, Popconfirm, Card, Row, Col } from 'antd';
import { PlusOutlined, SearchOutlined, ReloadOutlined, ExportOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { patientApi } from '../api/patients';
import type { Patient, PatientCreateRequest, PatientUpdateRequest } from '../types';

const PatientList = () => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [searchText, setSearchText] = useState('');
  const [genderFilter, setGenderFilter] = useState<string | undefined>();
  const [form] = Form.useForm();

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const res = await patientApi.list();
      if (res.success && res.data) {
        setPatients(res.data);
      }
    } catch {
      message.error('获取患者列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleCreate = () => {
    setEditingPatient(null);
    form.resetFields();
    setModalOpen(true);
  };

  const handleEdit = (record: Patient) => {
    setEditingPatient(record);
    form.setFieldsValue({
      name: record.name,
      gender: record.gender,
      birthDate: record.birthDate,
      idCard: record.idCard,
      phone: record.phone,
      address: record.address,
      contactName: record.contactName,
      contactPhone: record.contactPhone,
      contactRelation: record.contactRelation,
      medicalInsuranceNo: record.medicalInsuranceNo,
      remark: record.remark,
    });
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await patientApi.remove(id);
      message.success('删除成功');
      fetchPatients();
    } catch {
      message.error('删除失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingPatient) {
        await patientApi.update(editingPatient.id, values as PatientUpdateRequest);
        message.success('更新成功');
      } else {
        await patientApi.create(values as PatientCreateRequest);
        message.success('创建成功');
      }
      setModalOpen(false);
      fetchPatients();
    } catch (error: any) {
      if (error?.errorFields) return;
      message.error(editingPatient ? '更新失败' : '创建失败');
    }
  };

  const handleExport = () => {
    const headers = ['姓名', '性别', '出生日期', '身份证号', '手机号', '地址', '紧急联系人', '紧急联系电话', '与患者关系', '医保号', '备注'];
    const rows = filteredPatients.map(p => [
      p.name, p.gender || '', p.birthDate || '', p.idCard || '', p.phone || '',
      p.address || '', p.contactName || '', p.contactPhone || '', p.contactRelation || '',
      p.medicalInsuranceNo || '', p.remark || ''
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.map(c => `"${c}"`).join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `患者列表_${new Date().toLocaleDateString()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredPatients = patients.filter(p => {
    const matchSearch = !searchText ||
      p.name?.includes(searchText) ||
      p.phone?.includes(searchText) ||
      p.idCard?.includes(searchText) ||
      p.medicalInsuranceNo?.includes(searchText);
    const matchGender = !genderFilter || p.gender === genderFilter;
    return matchSearch && matchGender;
  });

  const columns = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Patient) => (
        <a onClick={() => navigate(`/patients/${record.id}`)}>{text}</a>
      ),
    },
    {
      title: '性别',
      dataIndex: 'gender',
      key: 'gender',
      width: 80,
      render: (v: string) => v ? <Tag color={v === '男' ? 'blue' : v === '女' ? 'pink' : 'default'}>{v}</Tag> : '-',
    },
    {
      title: '出生日期',
      dataIndex: 'birthDate',
      key: 'birthDate',
      width: 120,
      render: (v: string) => v ? v.split('T')[0] : '-',
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
      width: 130,
    },
    {
      title: '身份证号',
      dataIndex: 'idCard',
      key: 'idCard',
      width: 190,
      render: (v: string) => v || '-',
    },
    {
      title: '紧急联系人',
      dataIndex: 'contactName',
      key: 'contactName',
      width: 120,
      render: (v: string) => v || '-',
    },
    {
      title: '紧急联系电话',
      dataIndex: 'contactPhone',
      key: 'contactPhone',
      width: 140,
      render: (v: string) => v || '-',
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (v: string) => new Date(v).toLocaleString(),
    },
    {
      title: '操作',
      key: 'action',
      width: 160,
      render: (_: any, record: Patient) => (
        <Space>
          <Button type="link" size="small" onClick={() => navigate(`/patients/${record.id}`)}>详情</Button>
          <Button type="link" size="small" onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确认删除该患者？" onConfirm={() => handleDelete(record.id)} okText="确认" cancelText="取消">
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
              <Input
                placeholder="搜索姓名/手机号/身份证号"
                prefix={<SearchOutlined />}
                value={searchText}
                onChange={e => setSearchText(e.target.value)}
                style={{ width: 280 }}
                allowClear
              />
              <Select
                placeholder="性别筛选"
                value={genderFilter}
                onChange={setGenderFilter}
                allowClear
                style={{ width: 120 }}
                options={[
                  { value: '男', label: '男' },
                  { value: '女', label: '女' },
                ]}
              />
            </Space>
          </Col>
          <Col>
            <Space>
              <Button icon={<ReloadOutlined />} onClick={fetchPatients}>刷新</Button>
              <Button icon={<ExportOutlined />} onClick={handleExport}>导出</Button>
              <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>新增患者</Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={filteredPatients}
        loading={loading}
        pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (t) => `共 ${t} 条` }}
      />

      <Modal
        title={editingPatient ? '编辑患者' : '新增患者'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        width={720}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="name" label="姓名" rules={[{ required: true, message: '请输入姓名' }]}>
                <Input placeholder="请输入姓名" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="gender" label="性别">
                <Select placeholder="请选择性别" allowClear options={[
                  { value: '男', label: '男' },
                  { value: '女', label: '女' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="birthDate" label="出生日期">
                <Input type="date" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="idCard" label="身份证号">
                <Input placeholder="请输入身份证号" maxLength={18} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="phone" label="手机号">
                <Input placeholder="请输入手机号" maxLength={11} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="medicalInsuranceNo" label="医保号">
                <Input placeholder="请输入医保号" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="address" label="地址">
            <Input placeholder="请输入地址" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="contactName" label="紧急联系人">
                <Input placeholder="姓名" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="contactPhone" label="紧急联系电话">
                <Input placeholder="电话" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="contactRelation" label="与患者关系">
                <Select placeholder="请选择" allowClear options={[
                  { value: '配偶', label: '配偶' },
                  { value: '父母', label: '父母' },
                  { value: '子女', label: '子女' },
                  { value: '兄弟姐妹', label: '兄弟姐妹' },
                  { value: '其他', label: '其他' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="remark" label="备注">
            <Input.TextArea rows={3} placeholder="请输入备注" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default PatientList;