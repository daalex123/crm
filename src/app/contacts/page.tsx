'use client';

import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { AuthGuard } from '@/components/auth/auth-guard';
import { ContactForm } from '@/components/contacts/contact-form';
import { ContactDetails } from '@/components/contacts/contact-details';
import { Contact, Customer } from '@/types';
import { 
  Table, 
  Button, 
  Input, 
  Space, 
  Tag, 
  Avatar, 
  Typography, 
  Card,
  message,
  Popconfirm
} from 'antd';
import { 
  PlusOutlined, 
  SearchOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  EyeOutlined, 
  UserOutlined, 
  BankOutlined 
} from '@ant-design/icons';

const { Title, Text } = Typography;

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [contactsResponse, customersResponse] = await Promise.all([
          fetch('/api/contacts'),
          fetch('/api/customers'),
        ]);
        
        const contactsData = await contactsResponse.json();
        const customersData = await customersResponse.json();
        
        setContacts(contactsData);
        setCustomers(customersData);
      } catch (error) {
        console.error('Failed to fetch data:', error);
        message.error('Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getCustomerName = (customerId: string) => {
    const customer = customers.find(c => c.id === customerId);
    return customer ? customer.name : `Customer ${customerId}`;
  };

  const getCustomer = (customerId: string) => {
    return customers.find(c => c.id === customerId) || null;
  };

  const filteredContacts = contacts.filter(contact =>
    contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.position?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    getCustomerName(contact.customer_id).toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateContact = async (contactData: Omit<Contact, 'id' | 'created_at' | 'updated_at' | 'user_id'>) => {
    try {
      const response = await fetch('/api/contacts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contactData),
      });

      if (response.ok) {
        const newContact = await response.json();
        setContacts(prev => [...prev, newContact]);
        setIsFormOpen(false);
        message.success('Contact created successfully!');
      } else {
        message.error('Failed to create contact');
      }
    } catch (error) {
      console.error('Error creating contact:', error);
      message.error('Error creating contact');
    }
  };

  const handleUpdateContact = async (contactData: Omit<Contact, 'id' | 'created_at' | 'updated_at' | 'user_id'>) => {
    if (!editingContact) return;

    try {
      const response = await fetch(`/api/contacts/${editingContact.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contactData),
      });

      if (response.ok) {
        const updatedContact = await response.json();
        setContacts(prev => prev.map(c => c.id === editingContact.id ? updatedContact : c));
        setEditingContact(null);
        setIsFormOpen(false);
        message.success('Contact updated successfully!');
      } else {
        message.error('Failed to update contact');
      }
    } catch (error) {
      console.error('Error updating contact:', error);
      message.error('Error updating contact');
    }
  };

  const handleDeleteContact = async (contactId: string) => {
    try {
      const response = await fetch(`/api/contacts/${contactId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setContacts(prev => prev.filter(c => c.id !== contactId));
        setIsDetailsOpen(false);
        setSelectedContact(null);
        message.success('Contact deleted successfully!');
      } else {
        message.error('Failed to delete contact');
      }
    } catch (error) {
      console.error('Error deleting contact:', error);
      message.error('Error deleting contact');
    }
  };

  const handleViewContact = (contact: Contact) => {
    setSelectedContact(contact);
    setIsDetailsOpen(true);
  };

  const handleEditContact = (contact: Contact) => {
    setEditingContact(contact);
    setIsFormOpen(true);
  };

  const handleAddContact = () => {
    setEditingContact(null);
    setIsFormOpen(true);
  };

  const columns = [
    {
      title: 'Contact',
      key: 'contact',
      render: (record: Contact) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Avatar icon={<UserOutlined />} style={{ marginRight: 12 }} />
          <div>
            <div style={{ fontWeight: 500 }}>
              {record.name}
            </div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.email}
            </Text>
            {record.phone && (
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {record.phone}
                </Text>
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      title: 'Company',
      key: 'company',
      render: (record: Contact) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <BankOutlined style={{ marginRight: 8, color: '#666' }} />
          <span>{getCustomerName(record.customer_id)}</span>
        </div>
      ),
    },
    {
      title: 'Position',
      dataIndex: 'position',
      key: 'position',
      render: (text: string) => text || '-',
    },
    {
      title: 'Department',
      dataIndex: 'department',
      key: 'department',
      render: (text: string) => text || '-',
    },
    {
      title: 'Type',
      key: 'type',
      render: (record: Contact) => (
        <Tag color={record.is_primary ? 'blue' : 'default'}>
          {record.is_primary ? 'Primary' : 'Secondary'}
        </Tag>
      ),
    },
    {
      title: 'Created',
      key: 'created',
      render: (record: Contact) => new Date(record.created_at).toLocaleDateString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: Contact) => (
        <Space>
          <Button 
            type="text" 
            icon={<EyeOutlined />} 
            onClick={() => handleViewContact(record)}
          />
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            onClick={() => handleEditContact(record)}
          />
          <Popconfirm
            title="Are you sure you want to delete this contact?"
            onConfirm={() => handleDeleteContact(record.id)}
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
          <Text>Loading contacts...</Text>
        </div>
      </MainLayout>
    );
  }

  return (
    <AuthGuard>
      <MainLayout>
      <div>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: 24 
        }}>
          <div>
            <Title level={2} style={{ margin: 0 }}>Contacts</Title>
            <Text type="secondary">Manage your customer contacts</Text>
          </div>
          <Button 
            type="primary" 
            icon={<PlusOutlined />} 
            onClick={handleAddContact}
          >
            Add Contact
          </Button>
        </div>

        <Card>
          <div style={{ marginBottom: 16 }}>
            <Input
              placeholder="Search contacts..."
              prefix={<SearchOutlined />}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: 300 }}
            />
          </div>
          
          <Table
            columns={columns}
            dataSource={filteredContacts}
            rowKey="id"
            loading={loading}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => 
                `${range[0]}-${range[1]} of ${total} contacts`,
            }}
          />
        </Card>

        {/* Contact Form Modal */}
        <ContactForm
          contact={editingContact || undefined}
          customers={customers}
          isOpen={isFormOpen}
          onClose={() => {
            setIsFormOpen(false);
            setEditingContact(null);
          }}
          onSubmit={editingContact ? handleUpdateContact : handleCreateContact}
        />

        {/* Contact Details Modal */}
        {selectedContact && (
          <ContactDetails
            contact={selectedContact}
            customer={getCustomer(selectedContact.customer_id)}
            onEdit={() => {
              setIsDetailsOpen(false);
              handleEditContact(selectedContact);
            }}
            onDelete={() => handleDeleteContact(selectedContact.id)}
            onClose={() => {
              setIsDetailsOpen(false);
              setSelectedContact(null);
            }}
          />
        )}
      </div>
      </MainLayout>
    </AuthGuard>
  );
}