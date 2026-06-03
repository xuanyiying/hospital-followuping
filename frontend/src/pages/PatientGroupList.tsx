import { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, Modal, Form, Input, Card, Row, Col, Popconfirm, Transfer, message } from 'antd';
import { PlusOutlined, UserAddOutlined, ReloadOutlined, TagOutlined } from '@ant-design/icons';
import { groupApi } from '../api/groups';
import type { PatientGroup, PatientTag } from '../api/groups';
import type { Patient } from '../types';
import { patientApi } from '../api/patients';

const PatientGroupList = () => {
  const [groups, setGroups] = useState<PatientGroup[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [tagModalOpen, setTagModalOpen] = useState(false);
  const [currentGroup, setCurrentGroup] = useState<PatientGroup | null>(null);
  const [selectedPatientIds, setSelectedPatientIds] = useState<number[]>([]);
  const [tags, setTags] = useState<PatientTag[]>([]);
  const [form] = Form.useForm();
  const [tagForm] = Form.useForm();

  const fetchGroups = async () => {
    setLoading(true);
    try {
      const res = await groupApi.listGroups();
      if (res.success && res.data) setGroups(res.data);
    } catch {
      message.error('获取分组列表失败');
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
    fetchGroups();
    fetchPatients();
  }, []);

  const handleCreate = async () => {
    try {
      const values = await form.validateFields();
      await groupApi.createGroup(values as Partial<PatientGroup>);
      message.success('创建成功');
      setCreateModalOpen(false);
      fetchGroups();
    } catch (error: any) {
      if (error?.errorFields) return;
      message.error('创建失败');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await groupApi.removeGroup(id);
      message.success('删除成功');
      fetchGroups();
    } catch {
      message.error('删除失败');
    }
  };

  const handleAddMembers = (group: PatientGroup) => {
    setCurrentGroup(group);
    setSelectedPatientIds([]);
    setMemberModalOpen(true);
  };

  const handleSaveMembers = async () => {
    if (!currentGroup || selectedPatientIds.length === 0) {
      message.warning('请选择要添加的患者');
      return;
    }
    try {
      await groupApi.addMembers(currentGroup.id, selectedPatientIds);
      message.success('成员添加成功');
      setMemberModalOpen(false);
      fetchGroups();
    } catch {
      message.error('添加成员失败');
    }
  };

  const handleTags = async (groupId: number) => {
    // Get tags for first patient in the group for demo
    const group = groups.find(g => g.id === groupId);
    if (group?.members?.[0]?.patientId) {
      try {
        const res = await groupApi.listTagsByPatient(group.members[0].patientId);
        if (res.success && res.data) setTags(res.data);
      } catch {
        // Ignore
      }
    }
    setCurrentGroup(group || null);
    setTagModalOpen(true);
  };

  const handleAddTag = async () => {
    try {
      const values = await tagForm.validateFields();
      if (!currentGroup?.members?.[0]?.patientId) return;
      await groupApi.createTag({ patientId: currentGroup.members[0].patientId, ...values } as { patientId: number; name: string; status?: string; remark?: string });
      message.success('标签添加成功');
      tagForm.resetFields();
      if (currentGroup.members[0].patientId) {
        const res = await groupApi.listTagsByPatient(currentGroup.members[0].patientId);
        if (res.success && res.data) setTags(res.data);
      }
    } catch (error: any) {
      if (error?.errorFields) return;
      message.error('添加标签失败');
    }
  };

  const columns = [
    { title: '分组名称', dataIndex: 'name', key: 'name' },
    { title: '描述', dataIndex: 'description', key: 'description', render: (v: string) => v || '-', ellipsis: true },
    {
      title: '成员数',
      key: 'memberCount',
      width: 100,
      render: (_: any, record: PatientGroup) => <Tag color="blue">{record.members?.length || 0}人</Tag>,
    },
    { title: '管理科室', dataIndex: 'managedBy', key: 'managedBy', render: (v: string) => v || '-' },
    {
      title: '操作',
      key: 'action',
      width: 240,
      render: (_: any, record: PatientGroup) => (
        <Space>
          <Button type="link" size="small" icon={<UserAddOutlined />} onClick={() => handleAddMembers(record)}>添加患者</Button>
          <Button type="link" size="small" icon={<TagOutlined />} onClick={() => handleTags(record.id)}>标签</Button>
          <Popconfirm title="确认删除该分组？" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" size="small" danger>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const transferDataSource = patients.map(p => ({
    key: String(p.id),
    title: p.name,
    description: p.phone || '',
  }));

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Row justify="space-between" align="middle">
          <Col />
          <Col>
            <Space>
              <Button icon={<ReloadOutlined />} onClick={fetchGroups}>刷新</Button>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => { form.resetFields(); setCreateModalOpen(true); }}>新建分组</Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Table rowKey="id" columns={columns} dataSource={groups} loading={loading} pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} />

      <Modal title="新建患者分组" open={createModalOpen} onOk={handleCreate} onCancel={() => setCreateModalOpen(false)} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="分组名称" rules={[{ required: true, message: '请输入分组名称' }]}>
            <Input placeholder="请输入分组名称" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} placeholder="请输入描述" />
          </Form.Item>
          <Form.Item name="managedBy" label="管理科室">
            <Input placeholder="请输入管理科室" />
          </Form.Item>
          <Form.Item name="criteria" label="入组条件">
            <Input.TextArea rows={2} placeholder="请输入入组条件描述" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`添加患者到: ${currentGroup?.name || ''}`}
        open={memberModalOpen}
        onOk={handleSaveMembers}
        onCancel={() => setMemberModalOpen(false)}
        width={700}
      >
        <Transfer
          dataSource={transferDataSource}
          targetKeys={selectedPatientIds.map(String)}
          onChange={(keys) => setSelectedPatientIds(keys.map(Number))}
          render={item => `${item.title} ${item.description}`}
          titles={['可选患者', '已选患者']}
          listStyle={{ width: 300, height: 400 }}
          showSearch
          filterOption={(input, item) => item.title?.includes(input) || item.description?.includes(input)}
        />
      </Modal>

      <Modal title={`标签管理`} open={tagModalOpen} onCancel={() => setTagModalOpen(false)} footer={null} width={600}>
        {tags.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            {tags.map(t => (
              <Tag key={t.id} closable onClose={() => {
                groupApi.removeTag(t.id).then(() => {
                  message.success('标签删除成功');
                  if (currentGroup?.members?.[0]?.patientId) {
                    groupApi.listTagsByPatient(currentGroup.members[0].patientId).then(res => {
                      if (res.success && res.data) setTags(res.data);
                    });
                  }
                });
              }} style={{ marginBottom: 4 }}>
                {t.name}
              </Tag>
            ))}
          </div>
        )}
        <Form form={tagForm} layout="inline">
          <Form.Item name="name" rules={[{ required: true, message: '请输入' }]}>
            <Input placeholder="标签名称" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" onClick={handleAddTag}>添加</Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default PatientGroupList;