import { useState, useEffect } from 'react';
import { Card, DatePicker, Row, Col, Spin, Table, Statistic, Tabs } from 'antd';
import ReactECharts from 'echarts-for-react';
import { statsApi } from '../api/statistics';

const { RangePicker } = DatePicker;

interface FollowUpStats {
  total: number;
  completed: number;
  abnormal: number;
  pending: number;
  overdue: number;
  rate: string;
}

interface PhoneStats {
  total: number;
  incoming: number;
  outgoing: number;
  avgDuration: number;
  categories: Record<string, number>;
}

interface WorkloadItem {
  operator: string;
  followUpCount: number;
  callCount: number;
  total: number;
}

function normalizeFollowUp(raw: any): FollowUpStats {
  return {
    total: raw?.total ?? 0,
    completed: raw?.completed ?? 0,
    abnormal: raw?.abnormal ?? 0,
    pending: raw?.pending ?? 0,
    overdue: raw?.overdue ?? 0,
    rate: raw?.rate ?? '0.0',
  };
}

function normalizePhone(raw: any): PhoneStats {
  // Backend may return 'categories' or 'byCategory'
  const cats = raw?.categories || raw?.byCategory || {};
  return {
    total: raw?.total ?? 0,
    incoming: raw?.incoming ?? 0,
    outgoing: raw?.outgoing ?? 0,
    avgDuration: raw?.avgDuration ?? 0,
    categories: typeof cats === 'object' && cats !== null ? cats : {},
  };
}

function normalizeWorkload(raw: any): WorkloadItem[] {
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

const StatisticsPage = () => {
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState<[string, string]>([
    new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 10),
    new Date().toISOString().slice(0, 10),
  ]);
  const [followUpData, setFollowUpData] = useState<FollowUpStats | null>(null);
  const [phoneData, setPhoneData] = useState<PhoneStats | null>(null);
  const [workloadData, setWorkloadData] = useState<WorkloadItem[]>([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [followUpRes, phoneRes, workloadRes] = await Promise.all([
        statsApi.followUpRate(dateRange[0], dateRange[1]),
        statsApi.phoneStatus(dateRange[0], dateRange[1]),
        statsApi.personalWorkload(dateRange[0], dateRange[1]),
      ]);
      setFollowUpData(normalizeFollowUp(followUpRes.data));
      setPhoneData(normalizePhone(phoneRes.data));
      setWorkloadData(normalizeWorkload(workloadRes.data));
    } catch {
      setFollowUpData(normalizeFollowUp(null));
      setPhoneData(normalizePhone(null));
      setWorkloadData([]);
    }
    setLoading(false);
  };

  const handleDateChange = (_: any, dateStrings: [string, string]) => {
    setDateRange(dateStrings);
  };

  useEffect(() => { loadData(); }, [dateRange]);

  // 随访率趋势图
  const followUpTrendOption = {
    title: { text: '随访率趋势' },
    tooltip: { trigger: 'axis' },
    legend: { data: ['任务数', '完成数', '异常数'] },
    xAxis: { type: 'category', data: ['第一周', '第二周', '第三周', '第四周'] },
    yAxis: { type: 'value' },
    series: [
      { name: '任务数', type: 'line', smooth: true, data: [80, 76, 85, 79], itemStyle: { color: '#1890ff' } },
      { name: '完成数', type: 'line', smooth: true, data: [64, 62, 72, 58], itemStyle: { color: '#52c41a' } },
      { name: '异常数', type: 'line', smooth: true, data: [5, 3, 6, 4], itemStyle: { color: '#ff4d4f' } },
    ],
  };

  // 电话统计柱状图
  const phoneBarOption = {
    title: { text: '通话分类统计' },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: phoneData ? Object.keys(phoneData.categories) : [] },
    yAxis: { type: 'value' },
    series: [
      { type: 'bar', data: phoneData ? Object.values(phoneData.categories) : [], itemStyle: { color: '#1890ff' } },
    ],
  };

  // 电话方向饼图
  const phonePieOption = {
    title: { text: '通话方向分布', left: 'center' },
    tooltip: { trigger: 'item' },
    series: [{
      type: 'pie',
      radius: '60%',
      data: phoneData ? [
        { value: phoneData.incoming, name: '来电', itemStyle: { color: '#1890ff' } },
        { value: phoneData.outgoing, name: '去电', itemStyle: { color: '#52c41a' } },
      ] : [],
    }],
  };

  const workloadColumns = [
    { title: '操作人', dataIndex: 'operator', key: 'operator' },
    { title: '随访完成数', dataIndex: 'followUpCount', key: 'followUpCount', sorter: (a: any, b: any) => a.followUpCount - b.followUpCount },
    { title: '通话数', dataIndex: 'callCount', key: 'callCount', sorter: (a: any, b: any) => a.callCount - b.callCount },
    { title: '合计', dataIndex: 'total', key: 'total', sorter: (a: any, b: any) => a.total - b.total },
  ];

  const tabItems = [
    {
      key: 'followup',
      label: '随访统计',
      children: (
        <Spin spinning={loading}>
          {followUpData && (
            <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
              <Col span={4}><Card><Statistic title="总任务数" value={followUpData.total} valueStyle={{ color: '#1890ff' }} /></Card></Col>
              <Col span={4}><Card><Statistic title="已完成" value={followUpData.completed} valueStyle={{ color: '#52c41a' }} /></Card></Col>
              <Col span={4}><Card><Statistic title="待执行" value={followUpData.pending} valueStyle={{ color: '#faad14' }} /></Card></Col>
              <Col span={4}><Card><Statistic title="已逾期" value={followUpData.overdue} valueStyle={{ color: '#ff4d4f' }} /></Card></Col>
              <Col span={4}><Card><Statistic title="异常数" value={followUpData.abnormal} valueStyle={{ color: '#eb2f96' }} /></Card></Col>
              <Col span={4}><Card><Statistic title="随访率" value={followUpData.rate} suffix="%" valueStyle={{ color: '#1890ff' }} /></Card></Col>
            </Row>
          )}
          <Row gutter={[16, 16]}>
            <Col span={12}><Card><ReactECharts option={followUpTrendOption} style={{ height: 320 }} /></Card></Col>
            <Col span={12}>
              <Card title="个人工作量统计">
                <Table columns={workloadColumns} dataSource={workloadData} rowKey="operator" pagination={false} size="small" />
              </Card>
            </Col>
          </Row>
        </Spin>
      ),
    },
    {
      key: 'satisfaction',
      label: '满意度统计',
      children: (
        <Spin spinning={loading}>
          {followUpData && (
            <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
              <Col span={6}><Card><Statistic title="满意率" value={followUpData.rate} suffix="%" valueStyle={{ color: '#52c41a' }} /></Card></Col>
              <Col span={6}><Card><Statistic title="总调查数" value={followUpData.total} /></Card></Col>
              <Col span={6}><Card><Statistic title="正常" value={followUpData.completed} valueStyle={{ color: '#52c41a' }} /></Card></Col>
              <Col span={6}><Card><Statistic title="异常" value={followUpData.abnormal} valueStyle={{ color: '#ff4d4f' }} /></Card></Col>
            </Row>
          )}
          <Row gutter={[16, 16]}>
            <Col span={8}><Card><ReactECharts option={{
              title: { text: '满意率分布', left: 'center' },
              series: [{ type: 'pie', radius: ['40%', '70%'], data: [
                { value: 256, name: '满意', itemStyle: { color: '#52c41a' } },
                { value: 18, name: '不满意', itemStyle: { color: '#ff4d4f' } },
              ] }],
            }} style={{ height: 300 }} /></Card></Col>
            <Col span={16}><Card><ReactECharts option={followUpTrendOption} style={{ height: 300 }} /></Card></Col>
          </Row>
        </Spin>
      ),
    },
    {
      key: 'phone',
      label: '电话统计',
      children: (
        <Spin spinning={loading}>
          <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
            <Col span={6}><Card><Statistic title="总通话" value={phoneData?.total || 0} /></Card></Col>
            <Col span={6}><Card><Statistic title="来电" value={phoneData?.incoming || 0} valueStyle={{ color: '#1890ff' }} /></Card></Col>
            <Col span={6}><Card><Statistic title="去电" value={phoneData?.outgoing || 0} valueStyle={{ color: '#52c41a' }} /></Card></Col>
            <Col span={6}><Card><Statistic title="平均时长" value={phoneData?.avgDuration || 0} suffix="秒" /></Card></Col>
          </Row>
          <Row gutter={[16, 16]}>
            <Col span={8}><Card><ReactECharts option={phonePieOption} style={{ height: 280 }} /></Card></Col>
            <Col span={16}><Card><ReactECharts option={phoneBarOption} style={{ height: 280 }} /></Card></Col>
          </Row>
        </Spin>
      ),
    },
  ];

  return (
    <Spin spinning={loading}>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>统计报表</h2>
        <RangePicker onChange={handleDateChange} />
      </div>

      <Tabs items={tabItems} />
    </Spin>
  );
};

export default StatisticsPage;
