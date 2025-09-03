'use client';

import { useState, useEffect } from 'react';
import { 
  Modal, 
  Form, 
  Select, 
  Button, 
  Table, 
  Space, 
  Tag, 
  Typography, 
  message,
  Popconfirm,
  Card,
  Row,
  Col,
  Statistic,
  Avatar,
  Input
} from 'antd';
import { 
  PlusOutlined, 
  DeleteOutlined,
  UserOutlined,
  TeamOutlined,
  SearchOutlined
} from '@ant-design/icons';
import { ProjectTeamMember, User } from '@/types';
import { PermissionGuard } from '@/components/auth/permission-guard';
import dayjs from 'dayjs';

const { Option } = Select;
const { Title, Text } = Typography;

interface TeamManagerProps {
  projectId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function TeamManager({ projectId, isOpen, onClose }: TeamManagerProps) {
  const [teamMembers, setTeamMembers] = useState<ProjectTeamMember[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [form] = Form.useForm();

  useEffect(() => {
    if (isOpen) {
      fetchTeamMembers();
      fetchUsers();
    }
  }, [isOpen, projectId]);

  const fetchTeamMembers = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/projects/${projectId}/team`);
      if (!response.ok) {
        throw new Error('Failed to fetch team members');
      }
      const data = await response.json();
      setTeamMembers(data);
    } catch (error) {
      console.error('Error fetching team members:', error);
      message.error('Failed to fetch team members');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users');
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleAddTeamMember = () => {
    form.resetFields();
    setIsFormOpen(true);
  };

  const handleRemoveTeamMember = async (memberId: string) => {
    try {
      const response = await fetch(`/api/projects/${projectId}/team/${memberId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to remove team member');
      }

      message.success('Team member removed successfully');
      fetchTeamMembers();
    } catch (error) {
      console.error('Error removing team member:', error);
      message.error('Failed to remove team member');
    }
  };

  const handleFormSubmit = async () => {
    try {
      const values = await form.validateFields();
      setFormLoading(true);

      const response = await fetch(`/api/projects/${projectId}/team`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        throw new Error('Failed to add team member');
      }

      message.success('Team member added successfully');
      setIsFormOpen(false);
      form.resetFields();
      fetchTeamMembers();
    } catch (error) {
      console.error('Error adding team member:', error);
      message.error(error instanceof Error ? error.message : 'Failed to add team member');
    } finally {
      setFormLoading(false);
    }
  };

  // Get available users (not already in team)
  const availableUsers = users.filter(user => 
    !teamMembers.some(member => member.user_id === user.id)
  );

  // Filter users based on search term
  const filteredUsers = availableUsers.filter(user =>
    (user.full_name || user.email).toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate team statistics
  const totalMembers = teamMembers.length;
  const uniqueRoles = [...new Set(teamMembers.map(member => member.role))].length;

  const columns = [
    {
      title: 'Member',
      key: 'member',
      render: (record: ProjectTeamMember) => (
        <Space>
          <Avatar size="small" icon={<UserOutlined />} />
          <div>
            <div style={{ fontWeight: 500 }}>
              {record.user?.full_name || record.user?.email}
            </div>
            {record.user?.email && record.user?.full_name && (
              <Text type="secondary" style={{ fontSize: 12 }}>
                {record.user.email}
              </Text>
            )}
          </div>
        </Space>
      ),
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => (
        <Tag color="blue">{role}</Tag>
      ),
    },
    {
      title: 'Joined',
      dataIndex: 'assigned_at',
      key: 'assigned_at',
      render: (date: string) => dayjs(date).format('MMM DD, YYYY'),
    },
    {
      title: 'Added By',
      key: 'added_by',
      render: (record: ProjectTeamMember) => (
        record.assigned_by_user ? (
          <Text type="secondary">
            {record.assigned_by_user.full_name || record.assigned_by_user.email}
          </Text>
        ) : (
          <Text type="secondary">System</Text>
        )
      ),
    },
    {
      title: 'Status',
      dataIndex: 'is_active',
      key: 'is_active',
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? 'Active' : 'Inactive'}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: ProjectTeamMember) => (
        <PermissionGuard permission="projects.manage_team">
          <Popconfirm
            title="Remove Team Member"
            description="Are you sure you want to remove this team member?"
            onConfirm={() => handleRemoveTeamMember(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
            >
              Remove
            </Button>
          </Popconfirm>
        </PermissionGuard>
      ),
    },
  ];

  return (
    <Modal
      title="Manage Project Team"
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={1000}
    >
      {/* Team Statistics */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={12}>
          <Card>
            <Statistic
              title="Team Members"
              value={totalMembers}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card>
            <Statistic
              title="Unique Roles"
              value={uniqueRoles}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Team Members Table */}
      <Card
        title="Team Members"
        extra={
          <PermissionGuard permission="projects.manage_team">
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAddTeamMember}
            >
              Add Team Member
            </Button>
          </PermissionGuard>
        }
      >
        <Table
          columns={columns}
          dataSource={teamMembers}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} team members`,
          }}
        />
      </Card>

      {/* Add Team Member Form Modal */}
      <Modal
        title="Add Team Member"
        open={isFormOpen}
        onCancel={() => {
          setIsFormOpen(false);
          form.resetFields();
        }}
        footer={[
          <Button key="cancel" onClick={() => {
            setIsFormOpen(false);
            form.resetFields();
          }}>
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={formLoading}
            onClick={handleFormSubmit}
          >
            Add Member
          </Button>,
        ]}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
        >
          <Form.Item
            name="user_id"
            label="Select User"
            rules={[{ required: true, message: 'Please select a user' }]}
          >
            <Select
              placeholder="Search and select a user"
              showSearch
              optionFilterProp="children"
              filterOption={(input, option) =>
                (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
              }
              notFoundContent={
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  <Text type="secondary">No available users found</Text>
                </div>
              }
            >
              {filteredUsers.map(user => (
                <Option key={user.id} value={user.id}>
                  <div>
                    <div>{user.full_name || user.email}</div>
                    {user.email && user.full_name && (
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {user.email}
                      </Text>
                    )}
                  </div>
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="role"
            label="Role"
            rules={[{ required: true, message: 'Please enter a role' }]}
          >
            <Select
              placeholder="Select or enter a role"
              mode="tags"
              style={{ width: '100%' }}
              tokenSeparators={[',']}
            >
              <Option value="Project Manager">Project Manager</Option>
              <Option value="Developer">Developer</Option>
              <Option value="Designer">Designer</Option>
              <Option value="Tester">Tester</Option>
              <Option value="Analyst">Analyst</Option>
              <Option value="Consultant">Consultant</Option>
              <Option value="Reviewer">Reviewer</Option>
              <Option value="Observer">Observer</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </Modal>
  );
}
