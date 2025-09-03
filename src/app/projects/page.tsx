'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { AuthGuard } from '@/components/auth/auth-guard';
import { PermissionGuard } from '@/components/auth/permission-guard';
import { ProjectForm } from '@/components/projects/project-form';
import { Project } from '@/types';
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
  Progress,
  Modal,
  Row,
  Col,
  Statistic
} from 'antd';
import { 
  SearchOutlined, 
  PlusOutlined, 
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  TeamOutlined,
  CalendarOutlined,
  DollarOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

export default function ProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isProjectFormOpen, setIsProjectFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/projects');
      if (!response.ok) {
        throw new Error('Failed to fetch projects');
      }
      const data = await response.json();
      setProjects(data);
    } catch (error) {
      console.error('Error fetching projects:', error);
      message.error('Failed to fetch projects');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = () => {
    setEditingProject(null);
    setIsProjectFormOpen(true);
  };

  const handleEditProject = (project: Project) => {
    setEditingProject(project);
    setIsProjectFormOpen(true);
  };

  const handleDeleteProject = (project: Project) => {
    setProjectToDelete(project);
    setDeleteConfirmOpen(true);
  };

  const confirmDeleteProject = async () => {
    if (!projectToDelete) return;

    setDeleteLoading(true);
    try {
      const response = await fetch(`/api/projects/${projectToDelete.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete project');
      }

      message.success('Project deleted successfully');
      fetchProjects(); // Refresh the list
      setDeleteConfirmOpen(false);
      setProjectToDelete(null);
    } catch (error) {
      console.error('Error deleting project:', error);
      message.error(error instanceof Error ? error.message : 'Failed to delete project');
    } finally {
      setDeleteLoading(false);
    }
  };

  const cancelDeleteProject = () => {
    setDeleteConfirmOpen(false);
    setProjectToDelete(null);
  };

  const handleProjectFormSubmit = async (projectData: any) => {
    try {
      setFormLoading(true);
      
      const url = editingProject ? `/api/projects/${editingProject.id}` : '/api/projects';
      const method = editingProject ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(projectData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Failed to ${editingProject ? 'update' : 'create'} project`);
      }

      message.success(`Project ${editingProject ? 'updated' : 'created'} successfully`);
      setIsProjectFormOpen(false);
      setEditingProject(null);
      fetchProjects(); // Refresh the list
    } catch (error) {
      console.error('Error saving project:', error);
      message.error(error instanceof Error ? error.message : 'Failed to save project');
    } finally {
      setFormLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planning': return 'blue';
      case 'active': return 'green';
      case 'on_hold': return 'orange';
      case 'completed': return 'purple';
      case 'cancelled': return 'red';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'green';
      case 'medium': return 'blue';
      case 'high': return 'orange';
      case 'urgent': return 'red';
      default: return 'default';
    }
  };

  const formatCurrency = (amount?: number) => {
    if (!amount) return '$0';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const filteredProjects = projects.filter(project =>
    project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.client?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.project_manager?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate project statistics
  const totalProjects = projects.length;
  const activeProjects = projects.filter(p => p.status === 'active').length;
  const completedProjects = projects.filter(p => p.status === 'completed').length;
  const totalBudget = projects.reduce((sum, p) => sum + (p.budget || 0), 0);

  const columns = [
    {
      title: 'Project',
      key: 'project',
      render: (record: Project) => (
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
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
        </Tag>
      ),
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: string) => (
        <Tag color={getPriorityColor(priority)}>
          {priority.charAt(0).toUpperCase() + priority.slice(1)}
        </Tag>
      ),
    },
    {
      title: 'Progress',
      dataIndex: 'progress',
      key: 'progress',
      render: (progress: number) => (
        <div style={{ width: 100 }}>
          <Progress 
            percent={progress} 
            size="small" 
            strokeColor={progress >= 80 ? '#52c41a' : progress >= 50 ? '#1890ff' : '#ff4d4f'}
          />
        </div>
      ),
    },
    {
      title: 'Client',
      key: 'client',
      render: (record: Project) => (
        record.client ? (
          <Space>
            <Avatar size="small" icon={<TeamOutlined />} />
            <div>
              <div>{record.client.name}</div>
              {record.client.company && (
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {record.client.company}
                </Text>
              )}
            </div>
          </Space>
        ) : (
          <Text type="secondary">No client</Text>
        )
      ),
    },
    {
      title: 'Manager',
      key: 'manager',
      render: (record: Project) => (
        record.project_manager ? (
          <Space>
            <Avatar size="small" icon={<TeamOutlined />} />
            {record.project_manager.full_name || record.project_manager.email}
          </Space>
        ) : (
          <Text type="secondary">Not assigned</Text>
        )
      ),
    },
    {
      title: 'Budget',
      key: 'budget',
      render: (record: Project) => (
        <div>
          <div>{formatCurrency(record.budget)}</div>
          {record.actual_cost && record.actual_cost > 0 && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              Spent: {formatCurrency(record.actual_cost)}
            </Text>
          )}
        </div>
      ),
    },
    {
      title: 'End Date',
      dataIndex: 'end_date',
      key: 'end_date',
      render: (date: string) => date ? dayjs(date).format('MMM DD, YYYY') : 'No date',
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: Project) => (
        <Space>
          <PermissionGuard permission="projects.read">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => router.push(`/projects/${record.id}`)}
            >
              View
            </Button>
          </PermissionGuard>
          <PermissionGuard permission="projects.update">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEditProject(record)}
            >
              Edit
            </Button>
          </PermissionGuard>
          <PermissionGuard permission="projects.delete">
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDeleteProject(record)}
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
      <PermissionGuard permission="projects.read">
        <MainLayout>
          <div style={{ padding: '24px' }}>
            <div style={{ marginBottom: '24px' }}>
              <Row justify="space-between" align="middle">
                <Col>
                  <Title level={2} style={{ margin: 0 }}>
                    Project Management
                  </Title>
                  <Text type="secondary">
                    Manage and track your projects
                  </Text>
                </Col>
                <Col>
                  <PermissionGuard permission="projects.create">
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={handleCreateProject}
                    >
                      Create Project
                    </Button>
                  </PermissionGuard>
                </Col>
              </Row>
            </div>

            {/* Project Statistics */}
            <Row gutter={16} style={{ marginBottom: '24px' }}>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Total Projects"
                    value={totalProjects}
                    prefix={<TeamOutlined />}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Active Projects"
                    value={activeProjects}
                    valueStyle={{ color: '#3f8600' }}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Completed"
                    value={completedProjects}
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Total Budget"
                    value={totalBudget}
                    prefix="$"
                    precision={0}
                    valueStyle={{ color: '#722ed1' }}
                  />
                </Card>
              </Col>
            </Row>

            {/* Search and Filters */}
            <Card style={{ marginBottom: '24px' }}>
              <Input
                placeholder="Search projects by name, description, client, manager, or status..."
                prefix={<SearchOutlined />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '100%' }}
              />
            </Card>

            {/* Projects Table */}
            <Card>
              <Table
                columns={columns}
                dataSource={filteredProjects}
                rowKey="id"
                loading={loading}
                pagination={{
                  pageSize: 10,
                  showSizeChanger: true,
                  showQuickJumper: true,
                  showTotal: (total, range) =>
                    `${range[0]}-${range[1]} of ${total} projects`,
                }}
              />
            </Card>

            {/* Project Form Modal */}
            <ProjectForm
              project={editingProject || undefined}
              isOpen={isProjectFormOpen}
              onClose={() => {
                setIsProjectFormOpen(false);
                setEditingProject(null);
              }}
              onSubmit={handleProjectFormSubmit}
              loading={formLoading}
            />



            {/* Delete Confirmation Modal */}
            <Modal
              title="Delete Project"
              open={deleteConfirmOpen}
              onOk={confirmDeleteProject}
              onCancel={cancelDeleteProject}
              confirmLoading={deleteLoading}
              okText="Delete"
              cancelText="Cancel"
              okButtonProps={{ danger: true }}
            >
              <p>
                Are you sure you want to delete project{' '}
                <strong>{projectToDelete?.name}</strong>?
              </p>
              <p style={{ color: '#ff4d4f', marginTop: 16 }}>
                <strong>Warning:</strong> This action cannot be undone. The project will be permanently removed from the system.
              </p>
            </Modal>
          </div>
        </MainLayout>
      </PermissionGuard>
    </AuthGuard>
  );
}
