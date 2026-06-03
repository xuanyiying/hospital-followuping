import { useState } from 'react';
import { Card, Button, Form, Input, Select, message, Row, Col, Tag, Divider, Modal } from 'antd';
import {
  MessageOutlined,
  WechatOutlined,
  RobotOutlined,
  SyncOutlined,
  CloudServerOutlined,
} from '@ant-design/icons';
import { integrationApi } from '../api/integration';

const { TextArea } = Input;

const IntegrationPage = () => {
  const [smsLoading, setSmsLoading] = useState(false);
  const [wechatLoading, setWechatLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [hisLoading, setHisLoading] = useState(false);
  const [lisLoading, setLisLoading] = useState(false);

  const handleSendSms = async (values: any) => {
    setSmsLoading(true);
    try {
      const res = await integrationApi.sendSms(values.phone, values.content);
      message.success(res.data?.message || '短信发送成功');
    } catch {
      message.error('短信发送失败');
    }
    setSmsLoading(false);
  };

  const handleBatchSms = async (values: any) => {
    setSmsLoading(true);
    try {
      const phones = values.phones.split('\n').filter((p: string) => p.trim());
      const res = await integrationApi.sendSmsBatch(phones, values.content);
      message.success(res.data?.message || '批量短信发送成功');
    } catch {
      message.error('批量短信发送失败');
    }
    setSmsLoading(false);
  };

  const handleWechat = async (values: any) => {
    setWechatLoading(true);
    try {
      const res = await integrationApi.sendWechat(values.openId, values.templateId, {});
      message.success(res.data?.message || '微信消息发送成功');
    } catch {
      message.error('微信消息发送失败');
    }
    setWechatLoading(false);
  };

  const handleAiOutbound = async (values: any) => {
    setAiLoading(true);
    try {
      const res = await integrationApi.aiOutbound(values.phone, values.scriptId);
      message.success(res.data?.message || 'AI外呼任务创建成功');
    } catch {
      message.error('AI外呼任务创建失败');
    }
    setAiLoading(false);
  };

  const handleHisSync = async (department?: string) => {
    setHisLoading(true);
    try {
      const res = await integrationApi.syncHis(department);
      message.success(res.data?.message || 'HIS数据同步成功');
    } catch {
      message.error('HIS数据同步失败');
    }
    setHisLoading(false);
  };

  const handleLisSync = async () => {
    setLisLoading(true);
    try {
      const res = await integrationApi.syncLis();
      message.success(res.data?.message || 'LIS数据同步成功');
    } catch {
      message.error('LIS数据同步失败');
    }
    setLisLoading(false);
  };

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>第三方对接</h2>

      <Row gutter={[16, 16]}>
        <Col span={12}>
          <Card title={<span><MessageOutlined style={{ marginRight: 8 }} />短信平台</span>} extra={<Tag color="blue">已对接</Tag>}>
            <Form layout="vertical" onFinish={handleSendSms}>
              <Form.Item label="手机号" name="phone" rules={[{ required: true, message: '请输入手机号' }]}>
                <Input placeholder="请输入手机号" />
              </Form.Item>
              <Form.Item label="短信内容" name="content" rules={[{ required: true, message: '请输入短信内容' }]}>
                <TextArea rows={3} placeholder="请输入短信内容" maxLength={500} showCount />
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit" loading={smsLoading}>发送短信</Button>
                <Button style={{ marginLeft: 8 }} onClick={() => {
                  Modal.confirm({
                    title: '批量短信发送',
                    content: (
                      <Form layout="vertical" id="batchSmsForm" onFinish={handleBatchSms}>
                        <Form.Item label="手机号列表（每行一个）" name="phones">
                          <TextArea rows={4} placeholder="13800001111\n13800002222" />
                        </Form.Item>
                        <Form.Item label="短信内容" name="content">
                          <TextArea rows={2} />
                        </Form.Item>
                      </Form>
                    ),
                    onOk: () => new Promise(() => {}),
                  });
                }}>批量发送</Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col span={12}>
          <Card title={<span><WechatOutlined style={{ marginRight: 8, color: '#07c160' }} />微信公众号</span>} extra={<Tag color="green">已对接</Tag>}>
            <Form layout="vertical" onFinish={handleWechat}>
              <Form.Item label="用户OpenID" name="openId" rules={[{ required: true, message: '请输入OpenID' }]}>
                <Input placeholder="请输入用户OpenID" />
              </Form.Item>
              <Form.Item label="模板消息ID" name="templateId" rules={[{ required: true, message: '请输入模板ID' }]}>
                <Input placeholder="请输入模板消息ID" />
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit" loading={wechatLoading}>发送消息</Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col span={12}>
          <Card title={<span><RobotOutlined style={{ marginRight: 8 }} />AI外呼</span>} extra={<Tag color="orange">预留对接</Tag>}>
            <Form layout="vertical" onFinish={handleAiOutbound}>
              <Form.Item label="呼叫号码" name="phone" rules={[{ required: true, message: '请输入号码' }]}>
                <Input placeholder="请输入呼叫号码" />
              </Form.Item>
              <Form.Item label="话术模板" name="scriptId" rules={[{ required: true, message: '请选择话术' }]}>
                <Select placeholder="请选择话术模板" options={[
                  { label: '术后随访话术', value: 'script_post_surgery' },
                  { label: '慢病管理话术', value: 'script_chronic' },
                  { label: '满意度调查话术', value: 'script_satisfaction' },
                  { label: '健康提醒话术', value: 'script_health_remind' },
                ]} />
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit" loading={aiLoading}>发起AI外呼</Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col span={12}>
          <Card title={<span><CloudServerOutlined style={{ marginRight: 8 }} />HIS/LIS 数据同步</span>} extra={<Tag color="orange">预留对接</Tag>}>
            <Divider>同步 HIS 患者数据</Divider>
            <div style={{ marginBottom: 16 }}>
              <Select placeholder="选择科室（可选）" style={{ width: 200, marginRight: 8 }} options={[
                { label: '全部科室', value: '' },
                { label: '心内科', value: '心内科' },
                { label: '骨科', value: '骨科' },
                { label: '普外科', value: '普外科' },
                { label: '神经内科', value: '神经内科' },
              ]} onChange={(val) => handleHisSync(val || undefined)} />
              <Button icon={<SyncOutlined />} loading={hisLoading} onClick={() => handleHisSync()}>同步HIS数据</Button>
            </div>

            <Divider>同步 LIS 检验结果</Divider>
            <div>
              <Button icon={<SyncOutlined />} loading={lisLoading} onClick={handleLisSync}>同步LIS数据</Button>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default IntegrationPage;