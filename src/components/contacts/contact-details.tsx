'use client';

import { Contact, Customer } from '@/types';
import { Modal, Descriptions, Avatar, Tag, Button, Space, Divider } from 'antd';
import { 
  UserOutlined, 
  MailOutlined, 
  PhoneOutlined, 
  BankOutlined, 
  EnvironmentOutlined, 
  CalendarOutlined,
  EditOutlined,
  DeleteOutlined
} from '@ant-design/icons';

interface ContactDetailsProps {
  contact: Contact;
  customer: Customer | null;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export function ContactDetails({ contact, customer, onEdit, onDelete, onClose }: ContactDetailsProps) {
  return (
    <Modal
      title="Contact Details"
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
              {contact.name}
            </h2>
            <div style={{ marginTop: 8 }}>
              {contact.is_primary && (
                <Tag color="blue">Primary Contact</Tag>
              )}
              <span style={{ color: '#666', marginLeft: 8 }}>
                {contact.position || 'No position specified'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <Descriptions title="Contact Information" bordered column={1}>
        <Descriptions.Item label={<><MailOutlined /> Email</>}>
          {contact.email}
        </Descriptions.Item>
        {contact.phone && (
          <Descriptions.Item label={<><PhoneOutlined /> Phone</>}>
            {contact.phone}
          </Descriptions.Item>
        )}
        {contact.department && (
          <Descriptions.Item label={<><BankOutlined /> Department</>}>
            {contact.department}
          </Descriptions.Item>
        )}
      </Descriptions>

      {contact.notes && (
        <>
          <Divider />
          <Descriptions title="Additional Information" bordered column={1}>
            <Descriptions.Item label="Notes">
              {contact.notes}
            </Descriptions.Item>
          </Descriptions>
        </>
      )}

      {contact.address && (
        <>
          <Divider />
          <Descriptions title="Address Information" bordered column={1}>
            <Descriptions.Item label={<><EnvironmentOutlined /> Street</>}>
              {contact.address.street}
            </Descriptions.Item>
            <Descriptions.Item label={<><EnvironmentOutlined /> City</>}>
              {contact.address.city}
            </Descriptions.Item>
            <Descriptions.Item label={<><EnvironmentOutlined /> State</>}>
              {contact.address.state}
            </Descriptions.Item>
            <Descriptions.Item label={<><EnvironmentOutlined /> ZIP Code</>}>
              {contact.address.zipCode}
            </Descriptions.Item>
            <Descriptions.Item label={<><EnvironmentOutlined /> Country</>}>
              {contact.address.country}
            </Descriptions.Item>
          </Descriptions>
        </>
      )}

      {customer && (
        <>
          <Divider />
          <Descriptions title="Company Information" bordered column={1}>
            <Descriptions.Item label={<><BankOutlined /> Company</>}>
              {customer.name}
            </Descriptions.Item>
            {customer.industry && (
              <Descriptions.Item label={<><BankOutlined /> Industry</>}>
                {customer.industry}
              </Descriptions.Item>
            )}
            {customer.address && (
              <Descriptions.Item label={<><EnvironmentOutlined /> Company Address</>}>
                {customer.address.street}<br />
                {customer.address.city}, {customer.address.state} {customer.address.zipCode}<br />
                {customer.address.country}
              </Descriptions.Item>
            )}
          </Descriptions>
        </>
      )}

      <Divider />
      <Descriptions title="Record Information" bordered column={2}>
        <Descriptions.Item label={<><CalendarOutlined /> Created</>}>
          {new Date(contact.created_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Descriptions.Item>
        <Descriptions.Item label={<><CalendarOutlined /> Last Updated</>}>
          {new Date(contact.updated_at).toLocaleDateString('en-US', {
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
