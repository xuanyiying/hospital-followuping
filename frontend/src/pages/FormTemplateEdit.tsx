import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Form, Input, Select, Switch, Button, Space, Divider, Table, Modal, Tag, Popconfirm, message, Row, Col, InputNumber, Spin } from 'antd';
import { ArrowLeftOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { FormTypeMap, QuestionTypeMap } from '../types';
import { formApi } from '../api/forms';

interface QuestionForm {
  key: string;
  title: string;
  questionType: string;
  required: boolean;
  score?: number;
  options?: { label: string; value: string; score?: number; abnormal: boolean; abnormalPrompt?: string }[];
}

const FormTemplateEdit = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [form] = Form.useForm();
  const [questions, setQuestions] = useState<QuestionForm[]>([]);
  const [optionModalOpen, setOptionModalOpen] = useState(false);
  const [currentQuestionKey, setCurrentQuestionKey] = useState('');
  const [currentOptions, setCurrentOptions] = useState<{ label: string; value: string; score?: number; abnormal: boolean; abnormalPrompt?: string }[]>([]);
  const [pageLoading, setPageLoading] = useState(false);

  useEffect(() => {
    if (isEdit && id) {
      setPageLoading(true);
      formApi.getById(Number(id)).then(res => {
        if (res.success && res.data) {
          const t = res.data;
          form.setFieldsValue({
            name: t.name,
            description: t.description,
            formType: t.formType,
            scoringEnabled: t.scoringEnabled,
            totalScore: t.totalScore,
          });
          setQuestions((t.questions || []).map(q => ({
            key: `q_${q.id}`,
            title: q.title,
            questionType: q.questionType,
            required: q.required,
            score: q.score ?? undefined,
            options: (q.options || []).map(o => ({
              label: o.label,
              value: o.value || '',
              score: o.score ?? undefined,
              abnormal: o.abnormal,
              abnormalPrompt: o.abnormalPrompt || undefined,
            })),
          })));
        }
      }).catch(() => {
        message.error('获取表单信息失败');
      }).finally(() => setPageLoading(false));
    }
  }, [id]);

  const addQuestion = () => {
    const newQ: QuestionForm = {
      key: `q_${Date.now()}`,
      title: '',
      questionType: 'SINGLE_CHOICE',
      required: true,
      options: [],
    };
    setQuestions([...questions, newQ]);
  };

  const updateQuestion = (key: string, field: string, value: any) => {
    setQuestions(questions.map(q => q.key === key ? { ...q, [field]: value } : q));
  };

  const removeQuestion = (key: string) => {
    setQuestions(questions.filter(q => q.key !== key));
  };

  const openOptionEditor = (questionKey: string) => {
    setCurrentQuestionKey(questionKey);
    const q = questions.find(q => q.key === questionKey);
    setCurrentOptions(q?.options || []);
    setOptionModalOpen(true);
  };

  const addOption = () => {
    setCurrentOptions([...currentOptions, { label: '', value: '', abnormal: false }]);
  };

  const updateOption = (index: number, field: string, value: any) => {
    const updated = [...currentOptions];
    updated[index] = { ...updated[index], [field]: value };
    setCurrentOptions(updated);
  };

  const removeOption = (index: number) => {
    setCurrentOptions(currentOptions.filter((_, i) => i !== index));
  };

  const saveOptions = () => {
    setQuestions(questions.map(q =>
      q.key === currentQuestionKey ? { ...q, options: currentOptions } : q
    ));
    setOptionModalOpen(false);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      if (questions.length === 0) {
        message.warning('请至少添加一道题目');
        return;
      }
      for (const q of questions) {
        if (!q.title.trim()) {
          message.warning('请填写所有题目标题');
          return;
        }
      }
      const templateData = {
        ...values,
        questions: questions.map((q, i) => ({
          ...q,
          sortOrder: i + 1,
        })),
      };
      if (isEdit) {
        await formApi.update(Number(id), templateData);
      } else {
        await formApi.create(templateData);
      }
      message.success(isEdit ? '更新成功' : '创建成功');
      navigate('/forms');
    } catch (error: any) {
      if (error?.errorFields) return;
      message.error('保存失败');
    }
  };

  const questionColumns = [
    { title: '序号', key: 'index', width: 60, render: (_: any, __: any, i: number) => i + 1 },
    {
      title: '题目标题',
      key: 'title',
      render: (_: any, record: QuestionForm) => (
        <Input value={record.title} onChange={e => updateQuestion(record.key, 'title', e.target.value)} placeholder="请输入题目标题" />
      ),
    },
    {
      title: '题型',
      key: 'questionType',
      width: 140,
      render: (_: any, record: QuestionForm) => (
        <Select value={record.questionType} onChange={v => updateQuestion(record.key, 'questionType', v)} style={{ width: 120 }}
          options={Object.entries(QuestionTypeMap).map(([k, v]) => ({ value: k, label: v }))} />
      ),
    },
    {
      title: '必填',
      key: 'required',
      width: 70,
      render: (_: any, record: QuestionForm) => (
        <Switch checked={record.required} onChange={v => updateQuestion(record.key, 'required', v)} size="small" />
      ),
    },
    {
      title: '分值',
      key: 'score',
      width: 80,
      render: (_: any, record: QuestionForm) => (
        <InputNumber min={0} value={record.score} onChange={v => updateQuestion(record.key, 'score', v)} placeholder="分值" style={{ width: 70 }} />
      ),
    },
    {
      title: '选项',
      key: 'options',
      width: 100,
      render: (_: any, record: QuestionForm) => {
        const needOptions = ['SINGLE_CHOICE', 'MULTI_CHOICE', 'DROPDOWN', 'SCALE', 'RATING'].includes(record.questionType);
        if (!needOptions) return <Tag>无</Tag>;
        const abnormalCount = record.options?.filter(o => o.abnormal).length || 0;
        return (
          <Button type="link" size="small" onClick={() => openOptionEditor(record.key)}>
            {record.options?.length || 0} 个 {abnormalCount > 0 && <Tag color="red" style={{ marginLeft: 4 }}>{abnormalCount}异常</Tag>}
          </Button>
        );
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_: any, record: QuestionForm) => (
        <Popconfirm title="确认删除该题目？" onConfirm={() => removeQuestion(record.key)}>
          <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <Spin spinning={pageLoading}>
    <div>
      <Card title={isEdit ? '编辑表单' : '新建表单'} extra={<Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/forms')}>返回</Button>}>
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="name" label="表单名称" rules={[{ required: true, message: '请输入表单名称' }]}>
                <Input placeholder="请输入表单名称" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="formType" label="表单类型" initialValue="FOLLOW_UP">
                <Select options={Object.entries(FormTypeMap).map(([k, v]) => ({ value: k, label: v }))} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={2} placeholder="请输入表单描述" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={6}>
              <Form.Item name="scoringEnabled" label="评分模式" valuePropName="checked" initialValue={false}>
                <Switch />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="totalScore" label="总分">
                <InputNumber min={0} placeholder="总分" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
        </Form>

        <Divider>题目列表</Divider>

        <Table
          rowKey="key"
          columns={questionColumns}
          dataSource={questions}
          pagination={false}
          size="small"
          footer={() => (
            <Button type="dashed" block icon={<PlusOutlined />} onClick={addQuestion}>添加题目</Button>
          )}
        />

        <div style={{ marginTop: 24, textAlign: 'right' }}>
          <Space>
            <Button onClick={() => navigate('/forms')}>取消</Button>
            <Button type="primary" onClick={handleSave}>保存表单</Button>
          </Space>
        </div>
      </Card>

      <Modal title="编辑选项" open={optionModalOpen} onOk={saveOptions} onCancel={() => setOptionModalOpen(false)} width={700}>
        {currentOptions.map((opt, i) => (
          <Row key={i} gutter={8} align="middle" style={{ marginBottom: 8 }}>
            <Col span={6}>
              <Input value={opt.label} onChange={e => updateOption(i, 'label', e.target.value)} placeholder="选项文本" />
            </Col>
            <Col span={4}>
              <Input value={opt.value} onChange={e => updateOption(i, 'value', e.target.value)} placeholder="值" />
            </Col>
            <Col span={3}>
              <InputNumber value={opt.score} onChange={v => updateOption(i, 'score', v)} placeholder="分值" style={{ width: '100%' }} />
            </Col>
            <Col span={3}>
              <Switch checked={opt.abnormal} onChange={v => updateOption(i, 'abnormal', v)} checkedChildren="异常" unCheckedChildren="正常" />
            </Col>
            <Col span={6}>
              {opt.abnormal && (
                <Input value={opt.abnormalPrompt} onChange={e => updateOption(i, 'abnormalPrompt', e.target.value)} placeholder="异常提示" />
              )}
            </Col>
            <Col span={2}>
              <Button type="link" danger onClick={() => removeOption(i)} icon={<DeleteOutlined />} />
            </Col>
          </Row>
        ))}
        <Button type="dashed" block icon={<PlusOutlined />} onClick={addOption} style={{ marginTop: 8 }}>添加选项</Button>
      </Modal>
    </div>
    </Spin>
  );
};

export default FormTemplateEdit;