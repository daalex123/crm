'use client';

import { Role } from '@/types';
import { Modal, Descriptions, Tag, Button, Space, Typography, Divider, List } from 'antd';
import { 
  EditOutlined, 
  DeleteOutlined, 
  SafetyOutlined,
  KeyOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

interface RoleDetailsProps {
  role: Role;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export function RoleDetails({ role, onEdit, onDelete, onClose }: RoleDetailsProps) {
  // Group permissions by resource
  const groupedPermissions = role.permissions?.reduce((acc: any, permission) => {
    const resource = permission.resource;
    if (!acc[resource]) {
      acc[resource] = [];
    }
    acc[resource].push(permission);
    return acc;
  }, {}) || {};

  return (
    <Modal
      title="Role Details"
      open={true}
      onCancel={onClose}
      width={800}
      footer={[
        <Button key="edit" type="primary" icon={<EditOutlined />} onClick={onEdit} disabled={role.is_system_role}>
          Edit
        </Button>,
        <Button key="delete" danger icon={<DeleteOutlined />} onClick={onDelete} disabled={role.is_system_role}>
          Delete
        </Button>,
      ]}
    >
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
          <SafetyOutlined style={{ fontSize: 32, color: '#1890ff', marginRight: 16 }} />
          <div>
            <Title level={3} style={{ margin: 0 }}>
              {role.name.replace('_', ' ').toUpperCase()}
            </Title>
            <div style={{ marginTop: 8 }}>
              {role.is_system_role && (
                <Tag color="blue" icon={<InfoCircleOutlined />}>
                  System Role
                </Tag>
              )}
              <Text type="secondary" style={{ marginLeft: 8 }}>
                {role.description}
              </Text>
            </div>
          </div>
        </div>
      </div>

      <Descriptions title="Role Information" bordered column={1}>
        <Descriptions.Item label="Name">
          <Text code>{role.name}</Text>
        </Descriptions.Item>
        <Descriptions.Item label="Description">
          {role.description}
        </Descriptions.Item>
        <Descriptions.Item label="Type">
          <Tag color={role.is_system_role ? 'blue' : 'green'}>
            {role.is_system_role ? 'System Role' : 'Custom Role'}
          </Tag>
        </Descriptions.Item>
        <Descriptions.Item label="Created">
          {new Date(role.created_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Descriptions.Item>
        <Descriptions.Item label="Last Updated">
          {new Date(role.updated_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Descriptions.Item>
      </Descriptions>

      <Divider />

      <div>
        <Title level={4}>
          <KeyOutlined style={{ marginRight: 8 }} />
          Permissions ({role.permissions?.length || 0})
        </Title>
        
        {role.permissions && role.permissions.length > 0 ? (
          <div>
            {Object.entries(groupedPermissions).map(([resource, resourcePermissions]) => (
              <div key={resource} style={{ marginBottom: 24 }}>
                <Title level={5} style={{ textTransform: 'capitalize', marginBottom: 12 }}>
                  {resource.replace('_', ' ')}
                </Title>
                
                <List
                  size="small"
                  dataSource={resourcePermissions as any[]}
                  renderItem={(permission) => (
                    <List.Item>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
                        <Tag color="blue" style={{ textTransform: 'capitalize' }}>
                          {permission.action.replace('_', ' ')}
                        </Tag>
                        <Text type="secondary" style={{ flex: 1 }}>
                          {permission.description}
                        </Text>
                      </div>
                    </List.Item>
                  )}
                />
              </div>
            ))}
          </div>
        ) : (
          <Text type="secondary">No permissions assigned to this role.</Text>
        )}
      </div>
    </Modal>
  );
}
