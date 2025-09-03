'use client';

import React from 'react';
import { Card, Typography, Row, Col, Statistic, Tag, List, Avatar } from 'antd';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { DollarOutlined, RiseOutlined, TrophyOutlined, CheckCircleOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

interface RevenueData {
  month: string;
  monthName: string;
  revenue: number;
  dealCount: number;
  deals: Array<{
    id: string;
    title: string;
    value: number;
  }>;
}

interface RevenueChartProps {
  data: RevenueData[];
  loading?: boolean;
}

export const RevenueChart: React.FC<RevenueChartProps> = ({ data, loading = false }) => {
  // Calculate summary statistics
  const totalRevenue = (data || []).reduce((sum, item) => sum + item.revenue, 0);
  const totalDeals = (data || []).reduce((sum, item) => sum + item.dealCount, 0);
  const averageMonthlyRevenue = (data || []).length > 0 ? totalRevenue / (data || []).length : 0;
  const bestMonth = (data || []).reduce((best, current) => 
    current.revenue > best.revenue ? current : best, 
    { revenue: 0, monthName: 'N/A' }
  );

  // Prepare data for charts
  const chartData = (data || []).map(item => ({
    month: item.monthName,
    revenue: item.revenue,
    deals: item.dealCount,
    monthShort: new Date(item.month + '-01').toLocaleDateString('en-US', { month: 'short' })
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div style={{
          backgroundColor: 'white',
          padding: '12px',
          border: '1px solid #e2e8f0',
          borderRadius: '6px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
        }}>
          <p style={{ margin: 0, fontWeight: 'bold', marginBottom: '8px' }}>{label}</p>
          <p style={{ margin: 0, color: '#52c41a' }}>Revenue: ${data.revenue.toLocaleString()}</p>
          <p style={{ margin: 0, color: '#1890ff' }}>Deals: {data.deals}</p>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <Card title="Revenue Analytics" loading>
        <div style={{ height: 400 }} />
      </Card>
    );
  }

  return (
    <Card 
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <DollarOutlined />
          <span>Revenue Analytics</span>
        </div>
      }
      style={{ height: '100%' }}
    >
      {/* Summary Statistics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#f0fdf4' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#16a34a', marginBottom: '4px' }}>
              ${totalRevenue.toLocaleString()}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>Total Revenue</div>
          </div>
        </Col>
        <Col span={6}>
          <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#eff6ff' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#2563eb', marginBottom: '4px' }}>
              {totalDeals}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>Total Deals</div>
          </div>
        </Col>
        <Col span={6}>
          <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#fef3c7' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#d97706', marginBottom: '4px' }}>
              ${Math.round(averageMonthlyRevenue).toLocaleString()}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>Avg Monthly</div>
          </div>
        </Col>
        <Col span={6}>
          <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#fdf2f8' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#be185d', marginBottom: '4px' }}>
              {bestMonth.monthName}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>Best Month</div>
          </div>
        </Col>
      </Row>

      {/* Revenue Trend Chart */}
      <div style={{ height: 300, marginBottom: 24 }}>
        <Title level={5} style={{ color: '#1e293b', marginBottom: '16px' }}>Revenue Trend (Last 12 Months)</Title>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="monthShort" 
              stroke="#64748b"
              fontSize={12}
            />
            <YAxis 
              tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
              stroke="#64748b"
            />
            <RechartsTooltip content={<CustomTooltip />} />
            <Line 
              type="monotone" 
              dataKey="revenue" 
              stroke="#52c41a" 
              strokeWidth={3}
              dot={{ fill: '#52c41a', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#52c41a', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Deals Count Chart */}
      <div style={{ height: 200, marginBottom: 24 }}>
        <Title level={5} style={{ color: '#1e293b', marginBottom: '16px' }}>Deals Closed by Month</Title>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="monthShort" 
              stroke="#64748b"
              fontSize={12}
            />
            <YAxis stroke="#64748b" />
            <RechartsTooltip content={<CustomTooltip />} />
            <Bar dataKey="deals" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill="#1890ff" />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Top Performing Months */}
      <div>
        <Title level={5} style={{ color: '#1e293b', marginBottom: '16px' }}>Top Performing Months</Title>
        <List
          size="small"
          dataSource={(data || [])
            .filter(item => item.revenue > 0)
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5)
          }
          renderItem={(item, index) => (
            <List.Item
              style={{ 
                padding: '12px 0',
                borderBottom: '1px solid #f1f5f9'
              }}
            >
              <List.Item.Meta
                avatar={
                  <Avatar 
                    size="small" 
                    style={{ 
                      backgroundColor: index === 0 ? '#faad14' : index === 1 ? '#d9d9d9' : '#f0f0f0',
                      color: index < 2 ? 'white' : '#666'
                    }}
                  >
                    {index + 1}
                  </Avatar>
                }
                title={
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text strong style={{ color: '#1e293b' }}>{item.monthName}</Text>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Tag color="green">${item.revenue.toLocaleString()}</Tag>
                      <Text style={{ fontSize: '12px', color: '#64748b' }}>
                        {item.dealCount} deals
                      </Text>
                    </div>
                  </div>
                }
              />
            </List.Item>
          )}
          locale={{ emptyText: 'No revenue data available' }}
        />
      </div>
    </Card>
  );
};
