'use client';

import { Card, Statistic, Row, Col, List, Typography, Tag, Button, Space, Avatar, Pagination } from 'antd';
import { 
  UserOutlined, 
  TeamOutlined, 
  CheckCircleOutlined,
  ClockCircleOutlined,
  EyeOutlined
} from '@ant-design/icons';
import { Customer, Contact } from '@/types';
import Link from 'next/link';
import dayjs from 'dayjs';
import { useState, useMemo } from 'react';

const { Title, Text } = Typography;

interface CustomersContactsWidgetProps {
  totalCustomers: number;
  totalContacts: number;
  recentCustomers: Customer[];
}

export function CustomersContactsWidget({
  totalCustomers,
  totalContacts,
  recentCustomers
}: CustomersContactsWidgetProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // Calculate paginated customers
  const paginatedCustomers = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return recentCustomers.slice(startIndex, endIndex);
  }, [recentCustomers, currentPage, pageSize]);
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'green';
      case 'inactive': return 'red';
      case 'prospect': return 'blue';
      default: return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'Active';
      case 'inactive': return 'Inactive';
      case 'prospect': return 'Prospect';
      default: return status;
    }
  };

  return (
    <div>
      {/* Customer & Contact Statistics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={12}>
          <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#eff6ff' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#2563eb', marginBottom: '4px' }}>
              {totalCustomers}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>Total Customers</div>
          </div>
        </Col>
        <Col span={12}>
          <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#f0fdf4' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#16a34a', marginBottom: '4px' }}>
              {totalContacts}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>Total Contacts</div>
          </div>
        </Col>
      </Row>

      {/* Customer Status Breakdown */}
      <div style={{ marginBottom: 24 }}>
        <Title level={5} style={{ color: '#1e293b', marginBottom: '16px' }}>Customer Status</Title>
        <Row gutter={[8, 8]}>
          {['active', 'prospect', 'inactive'].map((status) => {
            const count = recentCustomers.filter(customer => customer.status === status).length;
            return (
              <Col key={status} span={8}>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '12px 16px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0'
                }}>
                  <Tag color={getStatusColor(status)} style={{ margin: 0 }}>
                    {getStatusText(status)}
                  </Tag>
                  <Text strong style={{ color: '#1e293b' }}>{count}</Text>
                </div>
              </Col>
            );
          })}
        </Row>
      </div>

      {/* Recent Customers */}
      <div>
        <Title level={5} style={{ color: '#1e293b', marginBottom: '16px' }}>Recent Customers</Title>
        <List
          size="small"
          dataSource={paginatedCustomers}
          renderItem={(customer) => (
            <List.Item
              style={{ 
                padding: '12px 0',
                borderBottom: '1px solid #f1f5f9'
              }}
              actions={[
                <Link key="view" href={`/customers/${customer.id}`}>
                  <Button type="link" size="small" style={{ color: '#3b82f6' }}>View</Button>
                </Link>
              ]}
            >
              <List.Item.Meta
                avatar={
                  <Avatar 
                    size="small" 
                    icon={<UserOutlined />}
                    style={{ 
                      backgroundColor: customer.status === 'active' ? '#16a34a' : 
                                      customer.status === 'prospect' ? '#2563eb' : '#dc2626'
                    }}
                  />
                }
                title={
                  <Space wrap>
                    <Text strong style={{ 
                      color: '#1e293b',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: '200px'
                    }}>
                      {customer.name}
                    </Text>
                    <Tag color={getStatusColor(customer.status)}>
                      {getStatusText(customer.status)}
                    </Tag>
                  </Space>
                }
                description={
                  <Space direction="vertical" size={0}>
                    <Text style={{ fontSize: '12px', color: '#64748b' }}>
                      {customer.email}
                    </Text>
                    <Text style={{ fontSize: '12px', color: '#64748b' }}>
                      Created {dayjs(customer.created_at).format('MMM DD, YYYY')}
                    </Text>
                    {customer.company && (
                      <Text style={{ fontSize: '12px', color: '#64748b' }}>
                        {customer.company}
                      </Text>
                    )}
                  </Space>
                }
              />
            </List.Item>
          )}
          locale={{ emptyText: 'No recent customers' }}
        />
        
        {/* Pagination */}
        {recentCustomers.length > pageSize && (
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <Pagination
              current={currentPage}
              total={recentCustomers.length}
              pageSize={pageSize}
              onChange={setCurrentPage}
              size="small"
              showSizeChanger={false}
              showQuickJumper={false}
              showTotal={(total, range) => 
                `${range[0]}-${range[1]} of ${total} customers`
              }
            />
          </div>
        )}
      </div>
    </div>
  );
}
