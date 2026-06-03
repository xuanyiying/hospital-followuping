import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Descriptions, Form, Select, Input, Button, Space, Spin, Tag, message } from 'antd';
import { ArrowLeftOutlined, CheckOutlined } from '@ant-design/icons';
import { followUpTaskApi } from '../api/followup';
import { FollowUpStatusMap, FollowUpResultMap } from '../types';
import type { FollowUpTask } from '../types';

const FollowUpExecute = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [task, setTask] = useState<FollowUpTask | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    if (!id) return;
    const fetchTask = async () => {
      setLoading(true);
      try {
        const res = await followUpTaskApi.getById(Number(id));
        if (res.success && res.data) setTask(res.data);
      } catch {
        message.error('获取任务详情失败');
      } finally {
        setLoading(false);
      }
    };
    fetchTask();
  }, [id]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      await followUpTaskApi.execute(Number(id), {
        result: values.result,
        notes: values.notes,
        operator: values.operator,
      });
      message.success('随访执行成功');
      navigate('/followup-tasks');
    } catch (error: any) {
      if (error?.errorFields) return;
      message.error('执行失败');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spin size="large" style={{ display: 'block', marginTop: 100 }} />;
  if (!task) return <div>任务不存在</div>;

  return (
    <div>
      <Card title="随访执行" extra={<Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/followup-tasks')}>返回</Button>}>
        <Descriptions bordered column={2} style={{ marginBottom: 24 }}>
          <Descriptions.Item label="患者姓名">{task.patient?.name || '-'}</Descriptions.Item>
          <Descriptions.Item label="联系电话">{task.patient?.phone || '-'}</Descriptions.Item>
          <Descriptions.Item label="性别">{task.patient?.gender || '-'}</Descriptions.Item>
          <Descriptions.Item label="年龄">{task.patient?.birthDate ? `${new Date().getFullYear() - new Date(task.patient.birthDate).getFullYear()}岁` : '-'}</Descriptions.Item>
          <Descriptions.Item label="随访计划">{task.plan?.name || '-'}</Descriptions.Item>
          <Descriptions.Item label="计划日期">{task.scheduledDate?.split('T')[0]}</Descriptions.Item>
          <Descriptions.Item label="任务状态">
            {(() => { const m = FollowUpStatusMap[task.status]; return m ? <Tag color={m.color}>{m.text}</Tag> : task.status; })()}
          </Descriptions.Item>
          <Descriptions.Item label="科室">{task.plan?.department || '-'}</Descriptions.Item>
        </Descriptions>

        <Card type="inner" title="随访结果填写" style={{ marginTop: 16 }}>
          <Form form={form} layout="vertical">
            <Form.Item name="operator" label="随访人" rules={[{ required: true, message: '请输入随访人' }]}>
              <Input placeholder="请输入随访人姓名" />
            </Form.Item>
            <Form.Item name="result" label="随访结果" rules={[{ required: true, message: '请选择随访结果' }]}>
              <Select placeholder="请选择随访结果" options={Object.entries(FollowUpResultMap).map(([k, v]) => ({ value: k, label: v.text }))} />
            </Form.Item>
            <Form.Item name="notes" label="随访记录">
              <Input.TextArea rows={6} placeholder="请详细记录随访情况、患者反馈等信息" />
            </Form.Item>
            <Form.Item>
              <Space>
                <Button type="primary" icon={<CheckOutlined />} onClick={handleSubmit} loading={submitting}>提交结果</Button>
                <Button onClick={() => navigate('/followup-tasks')}>取消</Button>
              </Space>
            </Form.Item>
          </Form>
        </Card>
      </Card>
    </div>
  );
};

export default FollowUpExecute;