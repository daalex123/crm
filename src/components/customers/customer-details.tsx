'use client';

import { Customer } from '@/types';
import { Modal, Descriptions, Avatar, Tag, Button, Space, Divider, Typography } from 'antd';
import { 
  UserOutlined, 
  MailOutlined, 
  PhoneOutlined, 
  BankOutlined, 
  EnvironmentOutlined, 
  CalendarOutlined,
  EditOutlined,
  DeleteOutlined,
  FileTextOutlined
} from '@ant-design/icons';

const { Text } = Typography;

interface CustomerDetailsProps {
  customer: Customer;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export function CustomerDetails({ customer, onEdit, onDelete, onClose }: CustomerDetailsProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'green';
      case 'inactive':
        return 'red';
      case 'prospect':
        return 'orange';
      default:
        return 'default';
    }
  };

  return (
    <Modal
      title="Customer Details"
      open={true}
      onCancel={onClose}
      width={800}
      footer={[
        <Button key="edit" type="primary" icon={<EditOutlined />} onClick={onEdit}>
          Edit
        </Button>,
        <Button key="delete" danger icon={<DeleteOutlined />} onClick={onDelete}>
          Delete
        </Button>,
      ]}
    >
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
          <Avatar size={64} icon={<UserOutlined />} style={{ marginRight: 16 }} />
          <div>
            <h2 style={{ margin: 0, fontSize: 24, fontWeight: 'bold' }}>
              {customer.name}
            </h2>
            <div style={{ marginTop: 8 }}>
              <Tag color={getStatusColor(customer.status)}>
                {customer.status.charAt(0).toUpperCase() + customer.status.slice(1)}
              </Tag>
              {customer.company && (
                <span style={{ color: '#666', marginLeft: 8 }}>
                  {customer.company}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <Descriptions title="Contact Information" bordered column={1}>
        <Descriptions.Item label={<><MailOutlined /> Email</>}>
          {customer.email}
        </Descriptions.Item>
        {customer.phone && (
          <Descriptions.Item label={<><PhoneOutlined /> Phone</>}>
            {customer.phone}
          </Descriptions.Item>
        )}
        {customer.company && (
          <Descriptions.Item label={<><BankOutlined /> Company</>}>
            {customer.company}
          </Descriptions.Item>
        )}
        {customer.industry && (
          <Descriptions.Item label={<><BankOutlined /> Industry</>}>
            {customer.industry}
          </Descriptions.Item>
        )}
      </Descriptions>

      {customer.address && (
        <>
          <Divider />
          <Descriptions title="Address Information" bordered column={1}>
            <Descriptions.Item label={<><EnvironmentOutlined /> Street</>}>
              {customer.address.street}
            </Descriptions.Item>
            <Descriptions.Item label={<><EnvironmentOutlined /> City</>}>
              {customer.address.city}
            </Descriptions.Item>
            <Descriptions.Item label={<><EnvironmentOutlined /> State</>}>
              {customer.address.state}
            </Descriptions.Item>
            <Descriptions.Item label={<><EnvironmentOutlined /> ZIP Code</>}>
              {customer.address.zipCode}
            </Descriptions.Item>
            <Descriptions.Item label={<><EnvironmentOutlined /> Country</>}>
              {customer.address.country}
            </Descriptions.Item>
          </Descriptions>
        </>
      )}

      {customer.notes && (
        <>
          <Divider />
          <Descriptions title="Additional Information" bordered column={1}>
            <Descriptions.Item label={<><FileTextOutlined /> Notes</>}>
              {customer.notes}
            </Descriptions.Item>
          </Descriptions>
        </>
      )}

      <Divider />
      <Descriptions title="Record Information" bordered column={2}>
        <Descriptions.Item label={<><CalendarOutlined /> Created</>}>
          {new Date(customer.created_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Descriptions.Item>
        <Descriptions.Item label={<><CalendarOutlined /> Last Updated</>}>
          {new Date(customer.updated_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Descriptions.Item>
      </Descriptions>
    </Modal>
  );
}
