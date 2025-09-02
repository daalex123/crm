'use client';

import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { AuthGuard } from '@/components/auth/auth-guard';
import { StatsCard } from '@/components/dashboard/stats-card';
import { RecentActivities } from '@/components/dashboard/recent-activities';
import { DealsPipeline } from '@/components/dashboard/deals-pipeline';
import { DashboardStats } from '@/types';
import { UserOutlined, RiseOutlined, DollarOutlined, CheckSquareOutlined } from '@ant-design/icons';
import { Row, Col, Typography, Spin } from 'antd';

const { Title, Text } = Typography;

export default function Home() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/dashboard');
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error('Failed to fetch dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <MainLayout>
        <div style={{ textAlign: 'center', padding: '50px 0' }}>
          <Spin size="large" />
          <div style={{ marginTop: 16 }}>
            <Text>Loading dashboard...</Text>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!stats) {
    return (
      <MainLayout>
        <div style={{ textAlign: 'center', padding: '50px 0' }}>
          <Text type="danger">Failed to load dashboard data</Text>
        </div>
      </MainLayout>
    );
  }

  return (
    <AuthGuard>
      <MainLayout>
        <div>
          <div style={{ marginBottom: 24 }}>
            <Title level={2} style={{ margin: 0 }}>Dashboard</Title>
            <Text type="secondary">Welcome to your CRM dashboard</Text>
          </div>

          {/* Stats Cards */}
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col xs={24} sm={12} lg={6}>
              <StatsCard
                title="Total Customers"
                value={stats.totalCustomers}
                icon={<UserOutlined />}
              />
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <StatsCard
                title="Total Deals"
                value={stats.totalDeals}
                icon={<RiseOutlined />}
              />
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <StatsCard
                title="Total Revenue"
                value={`$${stats.totalRevenue.toLocaleString()}`}
                icon={<DollarOutlined />}
              />
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <StatsCard
                title="Active Tasks"
                value={stats.activeTasks}
                icon={<CheckSquareOutlined />}
              />
            </Col>
          </Row>

          {/* Charts and Activities */}
          <Row gutter={[16, 16]}>
            <Col xs={24} lg={12}>
              <DealsPipeline dealsByStage={stats.dealsByStage} />
            </Col>
            <Col xs={24} lg={12}>
              <RecentActivities activities={stats.recentActivities} />
            </Col>
          </Row>
        </div>
      </MainLayout>
    </AuthGuard>
  );
}