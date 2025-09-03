'use client';

import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { AuthGuard } from '@/components/auth/auth-guard';
import { PermissionGuard } from '@/components/auth/permission-guard';
import { OrganizationForm } from '@/components/organizations/organization-form';
import { OrganizationDetails } from '@/components/organizations/organization-details';
import { Organization } from '@/types';
import { 
  Table, 
  Button, 
  Input, 
  Space, 
  Tag, 
  Typography, 
  Card,
  message,
  Avatar,
  Modal,
  Popconfirm
} from 'antd';
import { 
  SearchOutlined, 
  PlusOutlined, 
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  TeamOutlined,
  GlobalOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

export default function OrganizationsPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrganization, setSelectedOrganization] = useState<Organization | null>(null);
  const [isOrganizationFormOpen, setIsOrganizationFormOpen] = useState(false);
  const [editingOrganization, setEditingOrganization] = useState<Organization | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [organizationToDelete, setOrganizationToDelete] = useState<Organization | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const fetchOrganizations = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/organizations');
      if (!response.ok) {
        throw new Error('Failed to fetch organizations');
      }
      const data = await response.json();
      setOrganizations(data);
    } catch (error) {
      console.error('Error fetching organizations:', error);
      message.error('Failed to fetch organizations');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrganization = () => {
    setEditingOrganization(null);
    setIsOrganizationFormOpen(true);
  };

  const handleEditOrganization = (organization: Organization) => {
    setEditingOrganization(organization);
    setIsOrganizationFormOpen(true);
  };

  const handleDeleteOrganization = (organization: Organization) => {
    setOrganizationToDelete(organization);
    setDeleteConfirmOpen(true);
  };

  const confirmDeleteOrganization = async () => {
    if (!organizationToDelete) return;

    setDeleteLoading(true);
    try {
      const response = await fetch(`/api/organizations/${organizationToDelete.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete organization');
      }

      message.success('Organization deleted successfully');
      fetchOrganizations(); // Refresh the list
      setDeleteConfirmOpen(false);
      setOrganizationToDelete(null);
    } catch (error) {
      console.error('Error deleting organization:', error);
      message.error(error instanceof Error ? error.message : 'Failed to delete organization');
    } finally {
      setDeleteLoading(false);
    }
  };

  const cancelDeleteOrganization = () => {
    setDeleteConfirmOpen(false);
    setOrganizationToDelete(null);
  };

  const handleOrganizationFormSubmit = async (organizationData: any) => {
    try {
      setFormLoading(true);
      
      const url = editingOrganization ? `/api/organizations/${editingOrganization.id}` : '/api/organizations';
      const method = editingOrganization ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(organizationData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Failed to ${editingOrganization ? 'update' : 'create'} organization`);
      }

      message.success(`Organization ${editingOrganization ? 'updated' : 'created'} successfully`);
      setIsOrganizationFormOpen(false);
      setEditingOrganization(null);
      fetchOrganizations(); // Refresh the list
    } catch (error) {
      console.error('Error saving organization:', error);
      message.error(error instanceof Error ? error.message : 'Failed to save organization');
    } finally {
      setFormLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'green';
      case 'inactive': return 'orange';
      case 'suspended': return 'red';
      default: return 'default';
    }
  };

  const getSizeColor = (size: string) => {
    switch (size) {
      case 'startup': return 'blue';
      case 'small': return 'green';
      case 'medium': return 'orange';
      case 'large': return 'purple';
      case 'enterprise': return 'red';
      default: return 'default';
    }
  };

  const filteredOrganizations = organizations.filter(organization =>
    organization.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    organization.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    organization.industry?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    organization.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    organization.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    {
      title: 'Organization',
      key: 'organization',
      render: (record: Organization) => (
        <Space>
          {record.logo_url ? (
            <Avatar src={record.logo_url} />
          ) : (
            <Avatar icon={<TeamOutlined />} />
          )}
          <div>
            <div style={{ fontWeight: 500 }}>{record.name}</div>
            {record.description && (
              <Text type="secondary" style={{ fontSize: 12 }}>
                {record.description.length > 50 
                  ? `${record.description.substring(0, 50)}...` 
                  : record.description}
              </Text>
            )}
          </div>
        </Space>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Tag>
      ),
    },
    {
      title: 'Size',
      dataIndex: 'size',
      key: 'size',
      render: (size: string) => size ? (
        <Tag color={getSizeColor(size)}>
          {size.charAt(0).toUpperCase() + size.slice(1)}
        </Tag>
      ) : '-',
    },
    {
      title: 'Industry',
      dataIndex: 'industry',
      key: 'industry',
      render: (industry: string) => industry || '-',
    },
    {
      title: 'Contact',
      key: 'contact',
      render: (record: Organization) => (
        <div>
          {record.email && (
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {record.email}
              </Text>
            </div>
          )}
          {record.website && (
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                <GlobalOutlined /> {record.website}
              </Text>
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Created',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date: string) => new Date(date).toLocaleDateString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: Organization) => (
        <Space>
          <PermissionGuard permission="organizations.read">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => setSelectedOrganization(record)}
            >
              View
            </Button>
          </PermissionGuard>
          <PermissionGuard permission="organizations.update">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEditOrganization(record)}
            >
              Edit
            </Button>
          </PermissionGuard>
          <PermissionGuard permission="organizations.delete">
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDeleteOrganization(record)}
            >
              Delete
            </Button>
          </PermissionGuard>
        </Space>
      ),
    },
  ];

  return (
    <AuthGuard>
      <PermissionGuard permission="organizations.read">
        <MainLayout>
          <div style={{ padding: '24px' }}>
            <div style={{ marginBottom: '24px' }}>
              <Title level={2} style={{ margin: 0 }}>
                Organization Settings
              </Title>
              <Text type="secondary">
                Manage your organization settings and preferences
              </Text>
            </div>

            {/* Search and Filters */}
            <Card style={{ marginBottom: '24px' }}>
              <Input
                placeholder="Search organizations by name, description, industry, email, or status..."
                prefix={<SearchOutlined />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '100%' }}
              />
            </Card>

            {/* Organizations Table */}
            <Card
              title="Organizations"
              extra={
                <PermissionGuard permission="organizations.create">
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={handleCreateOrganization}
                  >
                    Create Organization
                  </Button>
                </PermissionGuard>
              }
            >
              <Table
                columns={columns}
                dataSource={filteredOrganizations}
                rowKey="id"
                loading={loading}
                pagination={{
                  pageSize: 10,
                  showSizeChanger: true,
                  showQuickJumper: true,
                  showTotal: (total, range) =>
                    `${range[0]}-${range[1]} of ${total} organizations`,
                }}
              />
            </Card>

            {/* Organization Form Modal */}
            <OrganizationForm
              organization={editingOrganization || undefined}
              isOpen={isOrganizationFormOpen}
              onClose={() => {
                setIsOrganizationFormOpen(false);
                setEditingOrganization(null);
              }}
              onSubmit={handleOrganizationFormSubmit}
              loading={formLoading}
            />

            {/* Organization Details Modal */}
            <Modal
              title="Organization Details"
              open={!!selectedOrganization}
              onCancel={() => setSelectedOrganization(null)}
              footer={[
                <Button key="close" onClick={() => setSelectedOrganization(null)}>
                  Close
                </Button>,
              ]}
              width={1000}
            >
              {selectedOrganization && (
                <OrganizationDetails
                  organization={selectedOrganization}
                  onEdit={() => {
                    setSelectedOrganization(null);
                    handleEditOrganization(selectedOrganization);
                  }}
                />
              )}
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal
              title="Delete Organization"
              open={deleteConfirmOpen}
              onOk={confirmDeleteOrganization}
              onCancel={cancelDeleteOrganization}
              confirmLoading={deleteLoading}
              okText="Delete"
              cancelText="Cancel"
              okButtonProps={{ danger: true }}
            >
              <p>
                Are you sure you want to delete organization{' '}
                <strong>{organizationToDelete?.name}</strong>?
              </p>
              <p style={{ color: '#ff4d4f', marginTop: 16 }}>
                <strong>Warning:</strong> This action cannot be undone. The organization will be permanently removed from the system.
              </p>
            </Modal>
          </div>
        </MainLayout>
      </PermissionGuard>
    </AuthGuard>
  );
}
