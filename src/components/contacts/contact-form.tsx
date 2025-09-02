'use client';

import { useState, useEffect } from 'react';
import { Modal, Form, Input, Select, Checkbox, Button, message } from 'antd';
import { Contact, Customer } from '@/types';

interface ContactFormProps {
  contact?: Contact;
  customers: Customer[];
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (contact: Omit<Contact, 'id' | 'created_at' | 'updated_at' | 'user_id'>) => void;
}

export function ContactForm({ contact, customers, isOpen, onClose, onSubmit }: ContactFormProps) {
  const [form] = Form.useForm();

  useEffect(() => {
    if (contact) {
      form.setFieldsValue({
        customer_id: contact.customer_id,
        name: contact.name,
        email: contact.email,
        phone: contact.phone || '',
        position: contact.position || '',
        department: contact.department || '',
        is_primary: contact.is_primary,
        notes: contact.notes || '',
        address: contact.address || {
          street: '',
          city: '',
          state: '',
          zipCode: '',
          country: '',
        },
      });
    } else {
      form.resetFields();
    }
  }, [contact, form]);

  const handleSubmit = async (values: any) => {
    try {
      await onSubmit(values);
      message.success(contact ? 'Contact updated successfully!' : 'Contact created successfully!');
      form.resetFields();
    } catch (error) {
      message.error('Failed to save contact');
    }
  };

  return (
    <Modal
      title={contact ? 'Edit Contact' : 'Add New Contact'}
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={600}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          is_primary: false,
        }}
      >
        <Form.Item
          name="customer_id"
          label="Customer"
          rules={[{ required: true, message: 'Please select a customer!' }]}
        >
          <Select placeholder="Select a customer">
            {customers.map((customer) => (
              <Select.Option key={customer.id} value={customer.id}>
                {customer.name}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          name="name"
          label="Full Name"
          rules={[{ required: true, message: 'Please enter full name!' }]}
        >
          <Input placeholder="Enter full name" />
        </Form.Item>

        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: 'Please enter email!' },
            { type: 'email', message: 'Please enter a valid email!' }
          ]}
        >
          <Input placeholder="Enter email address" />
        </Form.Item>

        <Form.Item
          name="phone"
          label="Phone"
        >
          <Input placeholder="Enter phone number" />
        </Form.Item>

        <Form.Item
          name="position"
          label="Position"
        >
          <Input placeholder="Enter position" />
        </Form.Item>

        <Form.Item
          name="department"
          label="Department"
        >
          <Input placeholder="Enter department" />
        </Form.Item>

        <Form.Item
          name="is_primary"
          valuePropName="checked"
        >
          <Checkbox>Primary Contact</Checkbox>
        </Form.Item>

        <Form.Item
          name="notes"
          label="Notes"
        >
          <Input.TextArea 
            rows={3} 
            placeholder="Enter any additional notes about the contact"
          />
        </Form.Item>

        <Form.Item label="Address">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Form.Item
              name={['address', 'street']}
              label="Street"
              style={{ marginBottom: 0 }}
            >
              <Input placeholder="Enter street address" />
            </Form.Item>
            
            <div style={{ display: 'flex', gap: 12 }}>
              <Form.Item
                name={['address', 'city']}
                label="City"
                style={{ flex: 1, marginBottom: 0 }}
              >
                <Input placeholder="Enter city" />
              </Form.Item>
              <Form.Item
                name={['address', 'state']}
                label="State"
                style={{ flex: 1, marginBottom: 0 }}
              >
                <Input placeholder="Enter state" />
              </Form.Item>
            </div>
            
            <div style={{ display: 'flex', gap: 12 }}>
              <Form.Item
                name={['address', 'zipCode']}
                label="ZIP Code"
                style={{ flex: 1, marginBottom: 0 }}
              >
                <Input placeholder="Enter ZIP code" />
              </Form.Item>
              <Form.Item
                name={['address', 'country']}
                label="Country"
                style={{ flex: 1, marginBottom: 0 }}
              >
                <Input placeholder="Enter country" />
              </Form.Item>
            </div>
          </div>
        </Form.Item>

        <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
          <Button onClick={onClose} style={{ marginRight: 8 }}>
            Cancel
          </Button>
          <Button type="primary" htmlType="submit">
            {contact ? 'Update Contact' : 'Create Contact'}
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  );
}
