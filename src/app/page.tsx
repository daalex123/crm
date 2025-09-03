'use client';

import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { AuthGuard } from '@/components/auth/auth-guard';
import { StatsCard } from '@/components/dashboard/stats-card';
import { RecentActivities } from '@/components/dashboard/recent-activities';
import { DealsPipeline } from '@/components/dashboard/deals-pipeline';
import { ProjectsWidget } from '@/components/dashboard/projects-widget';
import { CustomersContactsWidget } from '@/components/dashboard/customers-contacts-widget';
import { TasksWidget } from '@/components/dashboard/tasks-widget';
import { ProjectTasksWidget } from '@/components/dashboard/project-tasks-widget';
import { DashboardStats } from '@/types';
import { 
  UserOutlined, 
  RiseOutlined, 
  DollarOutlined, 
  CheckSquareOutlined,
  ProjectOutlined,
  TeamOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import { Row, Col, Typography, Spin, Button } from 'antd';

const { Title, Text } = Typography;

export default function Home() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/dashboard');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        
        // Ensure we have valid data structure
        if (data && typeof data === 'object') {
          setStats(data);
        } else {
          console.error('Invalid data structure received:', data);
          setStats(null);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard stats:', error);
        setStats(null);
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
        <div style={{ 
          padding: '24px', 
          backgroundColor: '#f8fafc', 
          minHeight: '100vh',
          maxWidth: '1400px',
          margin: '0 auto'
        }}>
          <div style={{ marginBottom: 32 }}>
            <Title level={1} style={{ 
              margin: 0, 
              fontSize: '32px', 
              fontWeight: '700', 
              color: '#1e293b',
              marginBottom: '8px'
            }}>
              Welcome Back, Darshana 👋
            </Title>
            <Text style={{ 
              fontSize: '16px', 
              color: '#64748b',
              display: 'block'
            }}>
              Here's what's happening with your CRM today
            </Text>
          </div>

          {/* Stats Cards */}
          <Row gutter={[24, 24]} style={{ marginBottom: 32 }}>
            <Col xs={24} sm={12} lg={6}>
              <div style={{
                background: '#667eea',
                padding: '24px',
                color: 'white',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Total Customers</div>
                    <div style={{ fontSize: '32px', fontWeight: '700', marginBottom: '8px' }}>
                      {stats.totalCustomers || 0}
                    </div>
                    <div style={{ fontSize: '12px', opacity: 0.8 }}>Active customers</div>
                  </div>
                  <div style={{ 
                    width: '48px', 
                    height: '48px', 
 
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px'
                  }}>
                    <UserOutlined />
                  </div>
                </div>
              </div>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <div style={{
                background: '#f5576c',
                padding: '24px',
                color: 'white',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Active Projects</div>
                    <div style={{ fontSize: '32px', fontWeight: '700', marginBottom: '8px' }}>
                      {stats.activeProjects || 0}
                    </div>
                    <div style={{ fontSize: '12px', opacity: 0.8 }}>In progress</div>
                  </div>
                  <div style={{ 
                    width: '48px', 
                    height: '48px', 
 
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px'
                  }}>
                    <ProjectOutlined />
                  </div>
                </div>
              </div>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <div style={{
                background: '#4facfe',
                padding: '24px',
                color: 'white',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Pending Tasks</div>
                    <div style={{ fontSize: '32px', fontWeight: '700', marginBottom: '8px' }}>
                      {stats.activeTasks || 0}
                    </div>
                    <div style={{ fontSize: '12px', opacity: 0.8 }}>To be completed</div>
                  </div>
                  <div style={{ 
                    width: '48px', 
                    height: '48px', 
 
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px'
                  }}>
                    <CheckSquareOutlined />
                  </div>
                </div>
              </div>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <div style={{
                background: '#43e97b',
                padding: '24px',
                color: 'white',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Total Revenue</div>
                    <div style={{ fontSize: '32px', fontWeight: '700', marginBottom: '8px' }}>
                      ${(stats.totalRevenue || 0).toLocaleString()}
                    </div>
                    <div style={{ fontSize: '12px', opacity: 0.8 }}>This month</div>
                  </div>
                  <div style={{ 
                    width: '48px', 
                    height: '48px', 
 
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px'
                  }}>
                    <DollarOutlined />
                  </div>
                </div>
              </div>
            </Col>
          </Row>

          {/* Main Content Grid */}
          <Row gutter={[24, 24]} style={{ alignItems: 'stretch' }}>
            {/* Left Column */}
            <Col xs={24} lg={16}>
              <Row gutter={[24, 24]} style={{ height: '100%' }}>
                {/* Projects Overview */}
                <Col xs={24}>
                  <div style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '24px',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
                    border: '1px solid #e2e8f0',
                    height: '100%'
                  }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      marginBottom: '24px'
                    }}>
                      <Title level={3} style={{ margin: 0, color: '#1e293b' }}>Projects Overview</Title>
                      <Button type="primary" size="small">
                        View All Projects
                      </Button>
                    </div>
                    <ProjectsWidget
                      totalProjects={stats.totalProjects || 0}
                      activeProjects={stats.activeProjects || 0}
                      totalProjectBudget={stats.totalProjectBudget || 0}
                      totalProjectCost={stats.totalProjectCost || 0}
                      projectsByStatus={stats.projectsByStatus || {}}
                      recentProjects={stats.recentProjects || []}
                    />
                  </div>
                </Col>

                {/* Tasks Overview */}
                <Col xs={24} lg={12}>
                  <div style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '24px',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
                    border: '1px solid #e2e8f0',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column'
                  }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      marginBottom: '24px'
                    }}>
                      <Title level={4} style={{ margin: 0, color: '#1e293b' }}>Recent Tasks</Title>
                      <Button type="link" size="small" style={{ padding: 0 }}>View All</Button>
                    </div>
                    <div style={{ flex: 1 }}>
                      <TasksWidget
                        totalTasks={stats.totalTasks || 0}
                        activeTasks={stats.activeTasks || 0}
                        recentTasks={stats.recentTasks || []}
                      />
                    </div>
                  </div>
                </Col>

                {/* Project Tasks */}
                <Col xs={24} lg={12}>
                  <div style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '24px',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
                    border: '1px solid #e2e8f0',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column'
                  }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      marginBottom: '24px'
                    }}>
                      <Title level={4} style={{ margin: 0, color: '#1e293b' }}>Project Tasks</Title>
                      <Button type="link" size="small" style={{ padding: 0 }}>View All</Button>
                    </div>
                    <div style={{ flex: 1 }}>
                      <ProjectTasksWidget
                        totalProjectTasks={stats.totalProjectTasks || 0}
                        activeProjectTasks={stats.activeProjectTasks || 0}
                        recentProjectTasks={stats.recentProjectTasks || []}
                      />
                    </div>
                  </div>
                </Col>
              </Row>
            </Col>

            {/* Right Column */}
            <Col xs={24} lg={8}>
              <Row gutter={[24, 24]} style={{ height: '100%' }}>
                {/* Customers & Contacts */}
                <Col xs={24}>
                  <div style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '24px',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
                    border: '1px solid #e2e8f0',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column'
                  }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      marginBottom: '24px'
                    }}>
                      <Title level={4} style={{ margin: 0, color: '#1e293b' }}>Customers & Contacts</Title>
                      <Button type="link" size="small" style={{ padding: 0 }}>View All</Button>
                    </div>
                    <div style={{ flex: 1 }}>
                      <CustomersContactsWidget
                        totalCustomers={stats.totalCustomers || 0}
                        totalContacts={stats.totalContacts || 0}
                        recentCustomers={stats.recentCustomers || []}
                      />
                    </div>
                  </div>
                </Col>

                {/* Deals Pipeline */}
                <Col xs={24}>
                  <div style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '24px',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
                    border: '1px solid #e2e8f0',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column'
                  }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      marginBottom: '24px'
                    }}>
                      <Title level={4} style={{ margin: 0, color: '#1e293b' }}>Deals Pipeline</Title>
                      <Button type="link" size="small" style={{ padding: 0 }}>View All</Button>
                    </div>
                    <div style={{ flex: 1 }}>
                      <DealsPipeline dealsByStage={stats.dealsByStage || {}} />
                    </div>
                  </div>
                </Col>
              </Row>
            </Col>
          </Row>
        </div>
      </MainLayout>
    </AuthGuard>
  );
}