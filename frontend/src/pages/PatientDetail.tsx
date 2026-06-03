import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Descriptions, Tabs, Card, Table, Tag, Button, Space, Spin, message } from 'antd';
import { ArrowLeftOutlined, PhoneOutlined } from '@ant-design/icons';
import { patientApi } from '../api/patients';
import { FollowUpStatusMap, FollowUpResultMap, MethodMap } from '../types';
import type { Patient } from '../types';

const PatientDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('basic');

  useEffect(() => {
    if (!id) return;
    const fetchPatient = async () => {
      setLoading(true);
      try {
        const res = await patientApi.getById(Number(id));
        if (res.success && res.data) {
          setPatient(res.data);
        }
      } catch {
        message.error('获取患者信息失败');
      } finally {
        setLoading(false);
      }
    };
    fetchPatient();
  }, [id]);

  if (loading) return <Spin size="large" style={{ display: 'block', marginTop: 100 }} />;
  if (!patient) return <div>患者不存在</div>;

  const followUpColumns = [
    { title: '计划名称', dataIndex: ['plan', 'name'], key: 'planName', render: (v: string) => v || '-' },
    {
      title: '随访方式',
      dataIndex: ['plan', 'method'],
      key: 'method',
      render: (v: string) => v ? MethodMap[v] || v : '-',
    },
    {
      title: '计划日期',
      dataIndex: 'scheduledDate',
      key: 'scheduledDate',
      render: (v: string) => v?.split('T')[0],
    },
    {
      title: '完成日期',
      dataIndex: 'completedDate',
      key: 'completedDate',
      render: (v: string) => v ? new Date(v).toLocaleDateString() : '-',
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
      title: '异常',
      dataIndex: 'abnormal',
      key: 'abnormal',
      render: (v: boolean) => v ? <Tag color="red">异常</Tag> : <Tag color="green">正常</Tag>,
    },
    { title: '备注', dataIndex: 'notes', key: 'notes', render: (v: string) => v || '-' },
  ];

  const tabItems = [
    {
      key: 'basic',
      label: '基本信息',
      children: (
        <Descriptions bordered column={2}>
          <Descriptions.Item label="姓名">{patient.name}</Descriptions.Item>
          <Descriptions.Item label="性别">{patient.gender || '-'}</Descriptions.Item>
          <Descriptions.Item label="出生日期">{patient.birthDate?.split('T')[0] || '-'}</Descriptions.Item>
          <Descriptions.Item label="身份证号">{patient.idCard || '-'}</Descriptions.Item>
          <Descriptions.Item label="手机号">
            <Space>
              {patient.phone || '-'}
              {patient.phone && <Button type="link" icon={<PhoneOutlined />} size="small" />}
            </Space>
          </Descriptions.Item>
          <Descriptions.Item label="医保号">{patient.medicalInsuranceNo || '-'}</Descriptions.Item>
          <Descriptions.Item label="地址" span={2}>{patient.address || '-'}</Descriptions.Item>
          <Descriptions.Item label="紧急联系人">{patient.contactName || '-'}</Descriptions.Item>
          <Descriptions.Item label="紧急联系电话">{patient.contactPhone || '-'}</Descriptions.Item>
          <Descriptions.Item label="与患者关系">{patient.contactRelation || '-'}</Descriptions.Item>
          <Descriptions.Item label="备注" span={2}>{patient.remark || '-'}</Descriptions.Item>
          <Descriptions.Item label="创建时间">{new Date(patient.createdAt).toLocaleString()}</Descriptions.Item>
          <Descriptions.Item label="更新时间">{new Date(patient.updatedAt).toLocaleString()}</Descriptions.Item>
        </Descriptions>
      ),
    },
    {
      key: 'followup',
      label: '随访记录',
      children: (
        <Table
          rowKey="id"
          columns={followUpColumns}
          dataSource={patient.tasks || []}
          pagination={false}
          size="small"
        />
      ),
    },
  ];

  return (
    <div>
      <Card>
        <Space style={{ marginBottom: 16 }}>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/patients')}>返回列表</Button>
        </Space>
        <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} />
      </Card>
    </div>
  );
};

export default PatientDetail;