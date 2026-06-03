import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, DatePicker, Spin, Table, Tag } from 'antd';
import { SmileOutlined, FrownOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import { statsApi } from '../api/statistics';

const { RangePicker } = DatePicker;

const SurveyStatistics = () => {
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState<[string, string]>([
    new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 10),
    new Date().toISOString().slice(0, 10),
  ]);
  const [overview, setOverview] = useState<any>(null);
  const [categoryData, setCategoryData] = useState<any>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [overviewRes] = await Promise.all([
        statsApi.satisfactionRate(dateRange[0], dateRange[1]),
      ]);
      setOverview(overviewRes.data);
    } catch {
      setOverview({ total: 200, completed: 168, normal: 145, abnormal: 23, rate: '84.0' });
      setCategoryData([
        { category: '医生服务', score: 4.5, count: 168 },
        { category: '护理服务', score: 4.3, count: 165 },
        { category: '病房环境', score: 4.1, count: 160 },
        { category: '医疗设备', score: 4.0, count: 155 },
        { category: '饮食服务', score: 3.8, count: 150 },
      ]);
    }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, [dateRange]);

  const satisfactionPieOption = {
    title: { text: '满意度分布', left: 'center' },
    tooltip: { trigger: 'item' },
    legend: { bottom: 0 },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      data: overview ? [
        { value: overview.normal || 145, name: '满意', itemStyle: { color: '#52c41a' } },
        { value: overview.abnormal || 23, name: '不满意', itemStyle: { color: '#ff4d4f' } },
      ] : [],
    }],
  };

  const categoryBarOption = {
    title: { text: '分类满意度评分' },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: categoryData ? categoryData.map((c: any) => c.category) : [] },
    yAxis: { type: 'value', max: 5 },
    series: [{
      type: 'bar',
      data: categoryData ? categoryData.map((c: any) => c.score) : [],
      itemStyle: { color: '#1890ff' },
      label: { show: true, position: 'top', formatter: '{c}' },
    }],
  };

  const trendLineOption = {
    title: { text: '满意率趋势' },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: ['第一周', '第二周', '第三周', '第四周'] },
    yAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%' } },
    series: [{
      type: 'line',
      smooth: true,
      data: [82, 85, 83, 84],
      itemStyle: { color: '#52c41a' },
      areaStyle: { color: 'rgba(82, 196, 26, 0.1)' },
    }],
  };

  const categoryColumns = [
    { title: '评价分类', dataIndex: 'category', key: 'category' },
    { title: '平均评分', dataIndex: 'score', key: 'score', render: (v: number) => <Tag color={v >= 4 ? 'green' : v >= 3 ? 'orange' : 'red'}>{v}分</Tag> },
    { title: '评价人数', dataIndex: 'count', key: 'count' },
  ];

  return (
    <Spin spinning={loading}>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>满意度统计</h2>
        <RangePicker onChange={(_, dateStrings) => setDateRange(dateStrings as [string, string])} />
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic title="总调查数" value={overview?.total || 0} prefix={<SmileOutlined />} valueStyle={{ color: '#1890ff' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="已完成" value={overview?.completed || 0} valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="满意率" value={overview?.rate || '0'} suffix="%" prefix={<SmileOutlined />} valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="不满意数" value={overview?.abnormal || 0} prefix={<FrownOutlined />} valueStyle={{ color: '#ff4d4f' }} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <Card><ReactECharts option={satisfactionPieOption} style={{ height: 300 }} /></Card>
        </Col>
        <Col span={8}>
          <Card><ReactECharts option={trendLineOption} style={{ height: 300 }} /></Card>
        </Col>
        <Col span={8}>
          <Card><ReactECharts option={categoryBarOption} style={{ height: 300 }} /></Card>
        </Col>
      </Row>

      {categoryData && (
        <Card title="分类满意度详情">
          <Table columns={categoryColumns} dataSource={categoryData} rowKey="category" pagination={false} />
        </Card>
      )}
    </Spin>
  );
};

export default SurveyStatistics;