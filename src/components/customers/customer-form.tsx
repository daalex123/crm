'use client';

import { useState, useEffect } from 'react';
import { Modal, Form, Input, Select, Button, message } from 'antd';
import { Customer } from '@/types';

const { Option } = Select;

interface CustomerFormProps {
  customer?: Customer;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

export function CustomerForm({ customer, isOpen, onClose, onSubmit }: CustomerFormProps) {
  const [form] = Form.useForm();

  useEffect(() => {
    if (customer) {
      form.setFieldsValue({
        name: customer.name,
        email: customer.email,
        phone: customer.phone || '',
        company: customer.company || '',
        industry: customer.industry || '',
        status: customer.status,
        notes: customer.notes || '',
        address: {
          street: customer.address?.street || '',
          city: customer.address?.city || '',
          state: customer.address?.state || '',
          zipCode: customer.address?.zipCode || '',
          country: customer.address?.country || '',
        },
      });
    } else {
      form.resetFields();
    }
  }, [customer, form]);

  const handleSubmit = async (values: any) => {
    try {
      await onSubmit(values);
      message.success(customer ? 'Customer updated successfully!' : 'Customer created successfully!');
      form.resetFields();
    } catch (error) {
      message.error('Failed to save customer');
    }
  };

  return (
    <Modal
      title={customer ? 'Edit Customer' : 'Add New Customer'}
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          status: 'active',
        }}
      >
        <div style={{ display: 'flex', gap: 16 }}>
          <Form.Item
            name="name"
            label="Customer Name"
            rules={[{ required: true, message: 'Please enter customer name!' }]}
            style={{ flex: 1 }}
          >
            <Input placeholder="Enter customer name" />
          </Form.Item>
          <Form.Item
            name="company"
            label="Company"
            style={{ flex: 1 }}
          >
            <Input placeholder="Enter company name" />
          </Form.Item>
        </div>

        <div style={{ display: 'flex', gap: 16 }}>
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Please enter email!' },
              { type: 'email', message: 'Please enter a valid email!' }
            ]}
            style={{ flex: 1 }}
          >
            <Input placeholder="Enter email address" />
          </Form.Item>
          <Form.Item
            name="phone"
            label="Phone"
            style={{ flex: 1 }}
          >
            <Input placeholder="Enter phone number" />
          </Form.Item>
        </div>

        <div style={{ display: 'flex', gap: 16 }}>
          <Form.Item
            name="industry"
            label="Industry"
            style={{ flex: 1 }}
          >
            <Input placeholder="Enter industry" />
          </Form.Item>
          <Form.Item
            name="status"
            label="Status"
            rules={[{ required: true, message: 'Please select status!' }]}
            style={{ flex: 1 }}
          >
            <Select placeholder="Select status">
              <Option value="active">Active</Option>
              <Option value="inactive">Inactive</Option>
              <Option value="prospect">Prospect</Option>
            </Select>
          </Form.Item>
        </div>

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

        <Form.Item
          name="notes"
          label="Notes"
        >
          <Input.TextArea 
            rows={3} 
            placeholder="Enter any additional notes about the customer"
          />
        </Form.Item>

        <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
          <Button onClick={onClose} style={{ marginRight: 8 }}>
            Cancel
          </Button>
          <Button type="primary" htmlType="submit">
            {customer ? 'Update Customer' : 'Create Customer'}
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  );
}
