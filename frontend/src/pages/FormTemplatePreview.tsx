import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Descriptions, Tag, Spin, Input, Radio, Checkbox, DatePicker, InputNumber, Rate, Select, Divider, message } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { QuestionTypeMap, FormTypeMap } from '../types';
import type { FormTemplate, FormQuestion } from '../types';
import { formApi } from '../api/forms';

const FormTemplatePreview = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [template, setTemplate] = useState<FormTemplate | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    formApi.getById(Number(id)).then(res => {
      if (res.success && res.data) setTemplate(res.data);
    }).catch(() => {
      message.error('获取表单信息失败');
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spin size="large" style={{ display: 'block', marginTop: 100 }} />;
  if (!template) return <div>表单不存在</div>;

  const renderQuestion = (q: FormQuestion, index: number) => {
    const typeMap: Record<string, React.ReactNode> = {
      SINGLE_CHOICE: (
        <Radio.Group>
          {q.options?.map((opt, i) => (
            <Radio key={i} value={opt.value || opt.label}>
              {opt.label}
              {opt.abnormal && <Tag color="red" style={{ marginLeft: 4 }}>异常</Tag>}
              {opt.score !== undefined && <Tag color="blue" style={{ marginLeft: 4 }}>{opt.score}分</Tag>}
            </Radio>
          ))}
        </Radio.Group>
      ),
      MULTI_CHOICE: (
        <Checkbox.Group>
          {q.options?.map((opt, i) => (
            <Checkbox key={i} value={opt.value || opt.label} style={{ display: 'block', marginBottom: 4 }}>
              {opt.label}
              {opt.abnormal && <Tag color="red" style={{ marginLeft: 4 }}>异常</Tag>}
            </Checkbox>
          ))}
        </Checkbox.Group>
      ),
      TEXT: <Input.TextArea rows={3} placeholder="请输入" />,
      NUMBER: <InputNumber style={{ width: '100%' }} placeholder="请输入数字" />,
      DATE: <DatePicker style={{ width: '100%' }} />,
      SCALE: (
        <Radio.Group>
          {q.options?.map((opt, i) => (
            <Radio.Button key={i} value={opt.value || opt.label}>{opt.label}</Radio.Button>
          ))}
        </Radio.Group>
      ),
      DROPDOWN: (
        <Select placeholder="请选择" style={{ width: '100%' }}
          options={q.options?.map(o => ({ value: o.value || o.label, label: o.label }))} />
      ),
      RATING: <Rate />,
    };

    return (
      <div key={q.id || index} style={{ marginBottom: 24 }}>
        <div style={{ marginBottom: 8, fontWeight: 500 }}>
          {index + 1}. {q.title}
          {q.required && <Tag color="red" style={{ marginLeft: 8 }}>必填</Tag>}
          {q.score !== undefined && <Tag color="blue" style={{ marginLeft: 4 }}>{q.score}分</Tag>}
          <span style={{ marginLeft: 8, color: '#999', fontSize: 12 }}>({QuestionTypeMap[q.questionType] || q.questionType})</span>
        </div>
        {typeMap[q.questionType] || <Input placeholder="请输入" />}
      </div>
    );
  };

  return (
    <Card
      title={`预览: ${template.name}`}
      extra={<Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/forms')}>返回</Button>}
    >
      <Descriptions column={2} bordered style={{ marginBottom: 24 }}>
        <Descriptions.Item label="表单类型">{FormTypeMap[template.formType] || template.formType}</Descriptions.Item>
        <Descriptions.Item label="评分模式">{template.scoringEnabled ? <Tag color="orange">启用</Tag> : '未启用'}</Descriptions.Item>
        {template.scoringEnabled && <Descriptions.Item label="总分">{template.totalScore || '-'}</Descriptions.Item>}
        <Descriptions.Item label="题目数">{template.questions?.length || 0}</Descriptions.Item>
      </Descriptions>

      {template.description && (
        <div style={{ marginBottom: 16, color: '#666' }}>{template.description}</div>
      )}

      <Divider>表单内容</Divider>

      {template.questions?.map((q, i) => renderQuestion(q, i)) || <div style={{ color: '#999', textAlign: 'center' }}>暂无题目</div>}
    </Card>
  );
};

export default FormTemplatePreview;