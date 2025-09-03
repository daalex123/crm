'use client';

import { useState, useEffect } from 'react';
import { 
  Card, 
  Button, 
  Table, 
  Space, 
  Tag, 
  Avatar, 
  Typography, 
  Row, 
  Col, 
  Statistic,
  message,
  Popconfirm
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  TeamOutlined,
  UserOutlined,
  ApartmentOutlined
} from '@ant-design/icons';
import { Department } from '@/types';
import { DepartmentForm } from '@/components/departments/department-form';
import { DepartmentDetails } from '@/components/departments/department-details';
import { PermissionGuard } from '@/components/auth/permission-guard';
import { AuthGuard } from '@/components/auth/auth-guard';
import { MainLayout } from '@/components/layout/main-layout';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      // Try the simple API first to avoid relationship issues
      const response = await fetch('/api/departments/simple');
      if (response.ok) {
        const data = await response.json();
        setDepartments(data || []);
      } else {
        // Fallback to regular API
        const fallbackResponse = await fetch('/api/departments');
        if (fallbackResponse.ok) {
          const data = await fallbackResponse.json();
          setDepartments(data || []);
        } else {
          const errorData = await fallbackResponse.json().catch(() => ({ error: 'Unknown error' }));
          if (fallbackResponse.status === 403) {
            message.error('You do not have permission to view departments');
          } else {
            message.error(errorData.error || 'Failed to fetch departments');
          }
        }
      }
    } catch (error) {
      console.error('Error fetching departments:', error);
      message.error('Error fetching departments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleCreateDepartment = () => {
    setEditingDepartment(null);
    setIsFormOpen(true);
  };

  const handleEditDepartment = (department: Department) => {
    setEditingDepartment(department);
    setIsFormOpen(true);
  };

  const handleViewDepartment = (department: Department) => {
    setSelectedDepartment(department);
    setIsDetailsOpen(true);
  };

  const handleDeleteDepartment = async (department: Department) => {
    try {
      const response = await fetch(`/api/departments/${department.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        message.success('Department deleted successfully');
        fetchDepartments();
      } else {
        const error = await response.json();
        message.error(error.error || 'Failed to delete department');
      }
    } catch (error) {
      console.error('Error deleting department:', error);
      message.error('Error deleting department');
    }
  };

  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setEditingDepartment(null);
    fetchDepartments();
  };

  const handleDetailsClose = () => {
    setIsDetailsOpen(false);
    setSelectedDepartment(null);
  };

  const columns = [
    {
      title: 'Department',
      key: 'name',
      render: (record: Department) => (
        <Space>
          <Avatar icon={<ApartmentOutlined />} />
          <div>
            <div style={{ fontWeight: 500 }}>{record.name}</div>
            {record.description && (
              <Text type="secondary" style={{ fontSize: 12 }}>
                {record.description}
              </Text>
            )}
          </div>
        </Space>
      ),
    },
    {
      title: 'Manager',
      dataIndex: 'manager_id',
      key: 'manager',
      render: (managerId: string) => (
        managerId ? (
          <Space>
            <Avatar size="small" icon={<UserOutlined />} />
            <Text>Manager Assigned</Text>
          </Space>
        ) : (
          <Text type="secondary">No manager assigned</Text>
        )
      ),
    },
    {
      title: 'Members',
      dataIndex: 'user_count',
      key: 'user_count',
      render: (count: number) => (
        <Space>
          <TeamOutlined />
          <Text>{count || 0}</Text>
        </Space>
      ),
    },
    {
      title: 'Parent Department',
      dataIndex: 'parent_department_id',
      key: 'parent_department',
      render: (parentId: string) => (
        parentId ? (
          <Tag color="blue">Has Parent</Tag>
        ) : (
          <Text type="secondary">Root department</Text>
        )
      ),
    },
    {
      title: 'Created',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date: string) => dayjs(date).format('MMM DD, YYYY'),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: Department) => (
        <Space>
          <Button 
            type="link" 
            size="small"
            onClick={() => handleViewDepartment(record)}
          >
            View
          </Button>
          <PermissionGuard permission="departments.update">
            <Button 
              type="link" 
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEditDepartment(record)}
            >
              Edit
            </Button>
          </PermissionGuard>
          <PermissionGuard permission="departments.delete">
            <Popconfirm
              title="Delete Department"
              description="Are you sure you want to delete this department? This action cannot be undone."
              onConfirm={() => handleDeleteDepartment(record)}
              okText="Yes"
              cancelText="No"
            >
              <Button 
                type="link" 
                size="small"
                danger
                icon={<DeleteOutlined />}
              >
                Delete
              </Button>
            </Popconfirm>
          </PermissionGuard>
        </Space>
      ),
    },
  ];

  const totalDepartments = departments.length;
  const totalMembers = departments.reduce((sum, dept) => sum + (dept.user_count || 0), 0);
  const departmentsWithManagers = departments.filter(dept => dept.manager_id).length;

  return (
    <AuthGuard>
      <PermissionGuard permission="departments.read">
        <MainLayout>
          <div style={{ padding: 24 }}>
            {/* Header */}
            <div style={{ marginBottom: 24 }}>
              <Row justify="space-between" align="middle">
                <Col>
                  <Title level={2} style={{ margin: 0 }}>
                    <ApartmentOutlined style={{ marginRight: 12 }} />
                    Departments
                  </Title>
                  <Text type="secondary">
                    Manage organizational departments and user assignments
                  </Text>
                </Col>
                <Col>
                  <PermissionGuard permission="departments.create">
                    <Button 
                      type="primary" 
                      icon={<PlusOutlined />}
                      onClick={handleCreateDepartment}
                    >
                      Create Department
                    </Button>
                  </PermissionGuard>
                </Col>
              </Row>
            </div>

      {/* Statistics */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card>
            <Statistic
              title="Total Departments"
              value={totalDepartments}
              prefix={<ApartmentOutlined />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="Total Members"
              value={totalMembers}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="Departments with Managers"
              value={departmentsWithManagers}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
      </Row>

            {/* Departments Table */}
            <Card>
              <Table
                columns={columns}
                dataSource={departments}
                rowKey="id"
                loading={loading}
                pagination={{
                  pageSize: 10,
                  showSizeChanger: true,
                  showQuickJumper: true,
                  showTotal: (total, range) => 
                    `${range[0]}-${range[1]} of ${total} departments`,
                }}
                locale={{
                  emptyText: loading ? 'Loading departments...' : 'No departments found. Create your first department to get started.'
                }}
              />
            </Card>

            {/* Department Form Modal */}
            <DepartmentForm
              isOpen={isFormOpen}
              onClose={() => setIsFormOpen(false)}
              onSuccess={handleFormSuccess}
              department={editingDepartment}
              departments={departments}
            />

            {/* Department Details Modal */}
            {selectedDepartment && (
              <DepartmentDetails
                department={selectedDepartment}
                isOpen={isDetailsOpen}
                onClose={handleDetailsClose}
                onUpdate={fetchDepartments}
              />
            )}
          </div>
        </MainLayout>
      </PermissionGuard>
    </AuthGuard>
  );
}
