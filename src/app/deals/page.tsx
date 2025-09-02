'use client';

import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { Deal } from '@/types';
import { 
  Table, 
  Button, 
  Input, 
  Space, 
  Tag, 
  Typography, 
  Card,
  message,
  Popconfirm,
  Select
} from 'antd';
import { 
  PlusOutlined, 
  SearchOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  EyeOutlined, 
  RiseOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

export default function DealsPage() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStage, setSelectedStage] = useState<string>('all');

  useEffect(() => {
    const fetchDeals = async () => {
      try {
        const response = await fetch('/api/deals');
        const data = await response.json();
        setDeals(data);
      } catch (error) {
        console.error('Failed to fetch deals:', error);
        message.error('Failed to load deals');
      } finally {
        setLoading(false);
      }
    };

    fetchDeals();
  }, []);

  const stages = [
    { key: 'all', label: 'All Stages' },
    { key: 'lead', label: 'Lead' },
    { key: 'qualified', label: 'Qualified' },
    { key: 'proposal', label: 'Proposal' },
    { key: 'negotiation', label: 'Negotiation' },
    { key: 'closed-won', label: 'Closed Won' },
    { key: 'closed-lost', label: 'Closed Lost' },
  ];

  const filteredDeals = deals.filter(deal => {
    const matchesSearch = deal.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         deal.customerId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStage = selectedStage === 'all' || deal.stage === selectedStage;
    return matchesSearch && matchesStage;
  });

  const getStageColor = (stage: string) => {
    switch (stage) {
      case 'lead':
        return 'default';
      case 'qualified':
        return 'blue';
      case 'proposal':
        return 'orange';
      case 'negotiation':
        return 'purple';
      case 'closed-won':
        return 'green';
      case 'closed-lost':
        return 'red';
      default:
        return 'default';
    }
  };

  const getPriorityColor = (probability: number) => {
    if (probability >= 80) return '#52c41a';
    if (probability >= 60) return '#faad14';
    if (probability >= 40) return '#fa8c16';
    return '#ff4d4f';
  };

  const handleDeleteDeal = async (dealId: string) => {
    try {
      const response = await fetch(`/api/deals/${dealId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setDeals(prev => prev.filter(d => d.id !== dealId));
        message.success('Deal deleted successfully!');
      } else {
        message.error('Failed to delete deal');
      }
    } catch (error) {
      console.error('Error deleting deal:', error);
      message.error('Error deleting deal');
    }
  };

  const columns = [
    {
      title: 'Deal',
      key: 'deal',
      render: (record: Deal) => (
        <div>
          <div style={{ fontWeight: 500 }}>
            {record.title}
          </div>
          {record.description && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.description}
            </Text>
          )}
        </div>
      ),
    },
    {
      title: 'Customer',
      dataIndex: 'customerId',
      key: 'customer',
      render: (customerId: string) => `Customer ${customerId}`,
    },
    {
      title: 'Value',
      key: 'value',
      render: (record: Deal) => (
        <Text strong>
          ${record.value.toLocaleString()} {record.currency}
        </Text>
      ),
    },
    {
      title: 'Stage',
      dataIndex: 'stage',
      key: 'stage',
      render: (stage: string) => (
        <Tag color={getStageColor(stage)}>
          {stage.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
        </Tag>
      ),
    },
    {
      title: 'Probability',
      dataIndex: 'probability',
      key: 'probability',
      render: (probability: number) => (
        <Text style={{ color: getPriorityColor(probability), fontWeight: 500 }}>
          {probability}%
        </Text>
      ),
    },
    {
      title: 'Expected Close',
      dataIndex: 'expectedCloseDate',
      key: 'expectedClose',
      render: (date: string) => new Date(date).toLocaleDateString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: Deal) => (
        <Space>
          <Button 
            type="text" 
            icon={<EyeOutlined />} 
            onClick={() => message.info('View deal details')}
          />
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            onClick={() => message.info('Edit deal')}
          />
          <Popconfirm
            title="Are you sure you want to delete this deal?"
            onConfirm={() => handleDeleteDeal(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  if (loading) {
    return (
      <MainLayout>
        <div style={{ textAlign: 'center', padding: '50px 0' }}>
          <Text>Loading deals...</Text>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: 24 
        }}>
          <div>
            <Title level={2} style={{ margin: 0 }}>Deals</Title>
            <Text type="secondary">Manage your sales pipeline</Text>
          </div>
          <Button 
            type="primary" 
            icon={<PlusOutlined />} 
            onClick={() => message.info('Add new deal')}
          >
            Add Deal
          </Button>
        </div>

        <Card>
          <div style={{ marginBottom: 16, display: 'flex', gap: 16 }}>
            <Input
              placeholder="Search deals..."
              prefix={<SearchOutlined />}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: 300 }}
            />
            <Select
              value={selectedStage}
              onChange={setSelectedStage}
              style={{ width: 200 }}
            >
              {stages.map((stage) => (
                <Option key={stage.key} value={stage.key}>
                  {stage.label}
                </Option>
              ))}
            </Select>
          </div>
          
          <Table
            columns={columns}
            dataSource={filteredDeals}
            rowKey="id"
            loading={loading}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => 
                `${range[0]}-${range[1]} of ${total} deals`,
            }}
          />
        </Card>
      </div>
    </MainLayout>
  );
}