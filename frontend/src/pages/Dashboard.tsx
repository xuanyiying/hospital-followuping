import { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, DatePicker, Spin, Button, List } from 'antd';
import {
  UserOutlined,
  FileTextOutlined,
  WarningOutlined,
  PhoneOutlined,
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import { statsApi } from '../api/statistics';
import { useNavigate } from 'react-router-dom';

const { RangePicker } = DatePicker;

function normalizePhone(raw: any) {
  const cats = raw?.categories || raw?.byCategory || {};
  return {
    total: raw?.total ?? 0,
    incoming: raw?.incoming ?? 0,
    outgoing: raw?.outgoing ?? 0,
    avgDuration: raw?.avgDuration ?? 0,
    categories: typeof cats === 'object' && cats !== null ? cats : {},
  };
}

function normalizeWorkload(raw: any) {
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === 'object') {
    return Object.entries(raw).map(([operator, v]: [string, any]) => ({
      operator,
      followUpCount: v?.followUpCount ?? v?.completed ?? 0,
      callCount: v?.callCount ?? 0,
      total: v?.total ?? (v?.followUpCount ?? v?.completed ?? 0) + (v?.callCount ?? 0),
    }));
  }
  return [];
}

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [overview, setOverview] = useState<any>(null);
  const [followUpData, setFollowUpData] = useState<any>(null);
  const [phoneData, setPhoneData] = useState<ReturnType<typeof normalizePhone> | null>(null);
  const [workloadData, setWorkloadData] = useState<ReturnType<typeof normalizeWorkload>>([]);
  const [dateRange, setDateRange] = useState<[string, string]>([
    new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 10),
    new Date().toISOString().slice(0, 10),
  ]);

  useEffect(() => {
    loadData();
  }, [dateRange]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [overviewRes, followUpRes, phoneRes, workloadRes] = await Promise.all([
        statsApi.dashboard(),
        statsApi.followUpRate(dateRange[0], dateRange[1]),
        statsApi.phoneStatus(dateRange[0], dateRange[1]),
        statsApi.personalWorkload(dateRange[0], dateRange[1]),
      ]);
      setOverview(overviewRes.data);
      setFollowUpData(followUpRes.data);
      setPhoneData(normalizePhone(phoneRes.data));
      setWorkloadData(normalizeWorkload(workloadRes.data));
    } catch {
      setOverview(null);
      setFollowUpData(null);
      setPhoneData(null);
      setWorkloadData([]);
    }
    setLoading(false);
  };

  const followUpPieOption = {
    title: { text: '随访任务状态', left: 'center' },
    tooltip: { trigger: 'item' },
    legend: { bottom: 0 },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      data: followUpData ? [
        { value: followUpData.completed || 0, name: '已完成', itemStyle: { color: '#52c41a' } },
        { value: followUpData.pending || 0, name: '待执行', itemStyle: { color: '#faad14' } },
        { value: followUpData.overdue || 0, name: '已逾期', itemStyle: { color: '#ff4d4f' } },
        { value: followUpData.abnormal || 0, name: '异常', itemStyle: { color: '#eb2f96' } },
      ] : [],
    }],
  };

  const phoneBarOption = {
    title: { text: '通话统计', left: 'center' },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: phoneData ? Object.keys(phoneData.categories) : [] },
    yAxis: { type: 'value' },
    series: [{ type: 'bar', data: phoneData ? Object.values(phoneData.categories) : [], itemStyle: { color: '#1890ff' } }],
  };

  const todoItems = [
    { title: `待执行随访任务 ${overview?.pendingTasks || 0} 项`, icon: <FileTextOutlined />, action: () => navigate('/followup-tasks') },
    { title: `异常任务 ${overview?.abnormalTasks || 0} 项需处理`, icon: <WarningOutlined />, action: () => navigate('/abnormal-tasks') },
    { title: `今日通话 ${overview?.todayCalls || 0} 次`, icon: <PhoneOutlined />, action: () => navigate('/calls') },
  ];

  return (
    <Spin spinning={loading}>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>工作台</h2>
        <RangePicker
          onChange={(_, dateStrings) => setDateRange(dateStrings as [string, string])}
        />
      </div>

      {/* 待办快捷入口 */}
      <Card title="今日待办" style={{ marginBottom: 16 }} size="small">
        <List
          size="small"
          dataSource={todoItems}
          renderItem={item => (
            <List.Item extra={<Button type="link" onClick={item.action}>查看</Button>}>
              <List.Item.Meta avatar={item.icon} title={item.title} />
            </List.Item>
          )}
        />
      </Card>

      <Row gutter={[16, 16]}>
        <Col span={6}>
          <Card><Statistic title="患者总数" value={overview?.patientCount || 0} prefix={<UserOutlined />} valueStyle={{ color: '#1890ff' }} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="待执行任务" value={overview?.pendingTasks || 0} prefix={<FileTextOutlined />} valueStyle={{ color: '#faad14' }} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="异常任务" value={overview?.abnormalTasks || 0} prefix={<WarningOutlined />} valueStyle={{ color: '#ff4d4f' }} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="今日通话" value={overview?.todayCalls || 0} prefix={<PhoneOutlined />} valueStyle={{ color: '#52c41a' }} /></Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={8}>
          <Card>
            <ReactECharts option={followUpPieOption} style={{ height: 300 }} />
            {followUpData && (
              <div style={{ textAlign: 'center', marginTop: 8 }}>
                <span style={{ fontSize: 24, fontWeight: 'bold', color: '#1890ff' }}>{followUpData.rate}%</span>
                <span style={{ marginLeft: 8, color: '#999' }}>随访完成率</span>
              </div>
            )}
          </Card>
        </Col>
        <Col span={8}>
          <Card><ReactECharts option={phoneBarOption} style={{ height: 340 }} /></Card>
        </Col>
        <Col span={8}>
          <Card title="个人工作量排行" size="small">
            <List
              size="small"
              dataSource={workloadData.slice(0, 5)}
              renderItem={(item: any) => (
                <List.Item>
                  <span>{item.operator}</span>
                  <span>随访 {item.followUpCount} | 通话 {item.callCount}</span>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </Spin>
  );
};

export default Dashboard;
