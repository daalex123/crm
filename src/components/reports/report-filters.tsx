'use client';

import React from 'react';
import { Card, Row, Col, DatePicker, Select, Button, Space, Typography } from 'antd';
import { FilterOutlined, ReloadOutlined, DownloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;
const { Option } = Select;
const { Title } = Typography;

interface ReportFiltersProps {
  onFiltersChange: (filters: {
    dateRange: [string, string] | null;
    projectId: string | null;
    status: string | null;
  }) => void;
  onRefresh: () => void;
  onExport: () => void;
  projects: Array<{ id: string; name: string; status: string }>;
  loading?: boolean;
}

export const ReportFilters: React.FC<ReportFiltersProps> = ({
  onFiltersChange,
  onRefresh,
  onExport,
  projects,
  loading = false
}) => {
  const [filters, setFilters] = React.useState({
    dateRange: null as [string, string] | null,
    projectId: null as string | null,
    status: null as string | null
  });

  const handleDateRangeChange = (dates: any) => {
    const newFilters = {
      ...filters,
      dateRange: dates ? [
        dates[0].format('YYYY-MM-DD'),
        dates[1].format('YYYY-MM-DD')
      ] as [string, string] : null
    };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleProjectChange = (projectId: string) => {
    const newFilters = {
      ...filters,
      projectId: projectId || null
    };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleStatusChange = (status: string) => {
    const newFilters = {
      ...filters,
      status: status || null
    };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleReset = () => {
    const resetFilters = {
      dateRange: null,
      projectId: null,
      status: null
    };
    setFilters(resetFilters);
    onFiltersChange(resetFilters);
  };

  const getStatusOptions = () => {
    const statuses = [...new Set(projects.map(p => p.status))];
    return statuses.map(status => ({
      value: status,
      label: status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')
    }));
  };

  return (
    <Card 
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FilterOutlined />
          <span>Report Filters</span>
        </div>
      }
      style={{ marginBottom: 24 }}
    >
      <Row gutter={[16, 16]} align="middle">
        <Col xs={24} sm={12} md={6}>
          <div>
            <Title level={5} style={{ margin: 0, marginBottom: 8, color: '#1e293b' }}>
              Date Range
            </Title>
            <RangePicker
              style={{ width: '100%' }}
              placeholder={['Start Date', 'End Date']}
              onChange={handleDateRangeChange}
              value={filters.dateRange ? [
                dayjs(filters.dateRange[0]),
                dayjs(filters.dateRange[1])
              ] : null}
              format="YYYY-MM-DD"
            />
          </div>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <div>
            <Title level={5} style={{ margin: 0, marginBottom: 8, color: '#1e293b' }}>
              Project
            </Title>
            <Select
              style={{ width: '100%' }}
              placeholder="All Projects"
              value={filters.projectId}
              onChange={handleProjectChange}
              allowClear
            >
              {projects.map(project => (
                <Option key={project.id} value={project.id}>
                  {project.name}
                </Option>
              ))}
            </Select>
          </div>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <div>
            <Title level={5} style={{ margin: 0, marginBottom: 8, color: '#1e293b' }}>
              Status
            </Title>
            <Select
              style={{ width: '100%' }}
              placeholder="All Statuses"
              value={filters.status}
              onChange={handleStatusChange}
              allowClear
            >
              {getStatusOptions().map(option => (
                <Option key={option.value} value={option.value}>
                  {option.label}
                </Option>
              ))}
            </Select>
          </div>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <div>
            <Title level={5} style={{ margin: 0, marginBottom: 8, color: '#1e293b' }}>
              Actions
            </Title>
            <Space>
              <Button 
                icon={<ReloadOutlined />} 
                onClick={onRefresh}
                loading={loading}
              >
                Refresh
              </Button>
              <Button 
                icon={<DownloadOutlined />} 
                onClick={onExport}
                type="primary"
              >
                Export
              </Button>
              <Button onClick={handleReset}>
                Reset
              </Button>
            </Space>
          </div>
        </Col>
      </Row>

      {/* Quick Filter Presets */}
      <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
        <Title level={5} style={{ margin: 0, marginBottom: 12, color: '#1e293b' }}>
          Quick Filters
        </Title>
        <Space wrap>
          <Button 
            size="small" 
            onClick={() => {
              const last30Days = [
                dayjs().subtract(30, 'day').format('YYYY-MM-DD'),
                dayjs().format('YYYY-MM-DD')
              ] as [string, string];
              handleDateRangeChange([dayjs(last30Days[0]), dayjs(last30Days[1])]);
            }}
          >
            Last 30 Days
          </Button>
          <Button 
            size="small" 
            onClick={() => {
              const last90Days = [
                dayjs().subtract(90, 'day').format('YYYY-MM-DD'),
                dayjs().format('YYYY-MM-DD')
              ] as [string, string];
              handleDateRangeChange([dayjs(last90Days[0]), dayjs(last90Days[1])]);
            }}
          >
            Last 90 Days
          </Button>
          <Button 
            size="small" 
            onClick={() => {
              const thisYear = [
                dayjs().startOf('year').format('YYYY-MM-DD'),
                dayjs().format('YYYY-MM-DD')
              ] as [string, string];
              handleDateRangeChange([dayjs(thisYear[0]), dayjs(thisYear[1])]);
            }}
          >
            This Year
          </Button>
          <Button 
            size="small" 
            onClick={() => handleStatusChange('active')}
          >
            Active Projects
          </Button>
          <Button 
            size="small" 
            onClick={() => handleStatusChange('completed')}
          >
            Completed Projects
          </Button>
        </Space>
      </div>
    </Card>
  );
};
