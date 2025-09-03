'use client';

import { useState, useEffect } from 'react';
import { 
  Modal, 
  Form, 
  Input, 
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
  Upload,
  Progress,
  Avatar
} from 'antd';
import { 
  PlusOutlined, 
  DeleteOutlined,
  DownloadOutlined,
  FileOutlined,
  UploadOutlined,
  FileTextOutlined,
  FileImageOutlined,
  FilePdfOutlined,
  FileExcelOutlined,
  FileWordOutlined,
  FileZipOutlined,
  EyeOutlined
} from '@ant-design/icons';
import { ProjectFile, ProjectTask } from '@/types';
import { FilePreview } from './file-preview';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Title, Text } = Typography;

interface FileManagerProps {
  projectId: string;
  taskId?: string;
  isOpen: boolean;
  onClose: () => void;
}

export function FileManager({ projectId, taskId, isOpen, onClose }: FileManagerProps) {
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingFile, setEditingFile] = useState<ProjectFile | null>(null);
  const [previewFile, setPreviewFile] = useState<ProjectFile | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    if (isOpen) {
      fetchFiles();
      if (!taskId) {
        fetchTasks();
      }
    }
  }, [isOpen, projectId, taskId]);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      const url = taskId 
        ? `/api/projects/${projectId}/tasks/${taskId}/files`
        : `/api/projects/${projectId}/files`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch files');
      }
      const data = await response.json();
      setFiles(data);
    } catch (error) {
      console.error('Error fetching files:', error);
      message.error('Failed to fetch files');
    } finally {
      setLoading(false);
    }
  };

  const fetchTasks = async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}/tasks`);
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const handleUpload = async (file: File) => {
    try {
      setUploading(true);
      setUploadProgress(0);

      const formData = new FormData();
      formData.append('file', file);
      if (taskId) {
        formData.append('task_id', taskId);
      }

      const response = await fetch(`/api/projects/${projectId}/files`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to upload file');
      }

      const uploadedFile = await response.json();
      setFiles(prev => [uploadedFile, ...prev]);
      message.success('File uploaded successfully');
    } catch (error) {
      console.error('Error uploading file:', error);
      message.error('Failed to upload file');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    try {
      const response = await fetch(`/api/projects/${projectId}/files/${fileId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete file');
      }

      message.success('File deleted successfully');
      fetchFiles();
    } catch (error) {
      console.error('Error deleting file:', error);
      message.error('Failed to delete file');
    }
  };

  const handleDownload = async (file: ProjectFile) => {
    try {
      const response = await fetch(`/api/projects/${projectId}/files/${file.id}/download`);
      if (!response.ok) {
        throw new Error('Failed to download file');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.file_name;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading file:', error);
      message.error('Failed to download file');
    }
  };

  const getFileIcon = (fileType: string) => {
    if (!fileType) return <FileOutlined />;
    
    const type = fileType.toLowerCase();
    if (type.includes('image')) return <FileImageOutlined />;
    if (type.includes('pdf')) return <FilePdfOutlined />;
    if (type.includes('excel') || type.includes('spreadsheet')) return <FileExcelOutlined />;
    if (type.includes('word') || type.includes('document')) return <FileWordOutlined />;
    if (type.includes('zip') || type.includes('archive')) return <FileZipOutlined />;
    if (type.includes('text')) return <FileTextOutlined />;
    return <FileOutlined />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileExtension = (fileName: string, fileType?: string) => {
    if (fileName && fileName.includes('.')) {
      const extension = fileName.split('.').pop()?.toUpperCase();
      return extension ? `.${extension}` : 'Unknown';
    }
    
    // Fallback to MIME type mapping if no extension in filename
    if (fileType) {
      const type = fileType.toLowerCase();
      if (type.includes('image/jpeg')) return '.JPG';
      if (type.includes('image/png')) return '.PNG';
      if (type.includes('image/gif')) return '.GIF';
      if (type.includes('image/webp')) return '.WEBP';
      if (type.includes('application/pdf')) return '.PDF';
      if (type.includes('application/msword')) return '.DOC';
      if (type.includes('application/vnd.openxmlformats-officedocument.wordprocessingml.document')) return '.DOCX';
      if (type.includes('application/vnd.ms-excel')) return '.XLS';
      if (type.includes('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')) return '.XLSX';
      if (type.includes('application/vnd.ms-powerpoint')) return '.PPT';
      if (type.includes('application/vnd.openxmlformats-officedocument.presentationml.presentation')) return '.PPTX';
      if (type.includes('text/plain')) return '.TXT';
      if (type.includes('text/csv')) return '.CSV';
      if (type.includes('application/json')) return '.JSON';
      if (type.includes('application/zip')) return '.ZIP';
      if (type.includes('application/x-rar-compressed')) return '.RAR';
    }
    
    return 'Unknown';
  };

  // Calculate file statistics
  const totalFiles = files.length;
  const totalSize = files.reduce((sum, file) => sum + (file.file_size || 0), 0);
  const fileTypes = [...new Set(files.map(file => getFileExtension(file.file_name, file.file_type)))].length;

  const handlePreview = (file: ProjectFile) => {
    setPreviewFile(file);
    setIsPreviewOpen(true);
  };

  const columns = [
    {
      title: 'File',
      key: 'file',
      render: (record: ProjectFile) => (
        <Space>
          {getFileIcon(record.file_type || '')}
          <div>
            <div 
              style={{ 
                fontWeight: 500, 
                cursor: 'pointer',
                color: '#1890ff'
              }}
              onClick={() => handlePreview(record)}
            >
              {record.file_name}
            </div>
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
      title: 'Size',
      dataIndex: 'file_size',
      key: 'file_size',
      render: (size: number) => formatFileSize(size || 0),
    },
    {
      title: 'Type',
      dataIndex: 'file_type',
      key: 'file_type',
      render: (type: string, record: ProjectFile) => (
        <Tag>{getFileExtension(record.file_name, type)}</Tag>
      ),
    },
    {
      title: 'Task',
      key: 'task',
      render: (record: ProjectFile) => (
        record.task_id ? (
          <Text type="secondary">Task File</Text>
        ) : (
          <Text type="secondary">Project File</Text>
        )
      ),
    },
    {
      title: 'Uploaded',
      dataIndex: 'uploaded_at',
      key: 'uploaded_at',
      render: (date: string) => dayjs(date).format('MMM DD, YYYY HH:mm'),
    },
    {
      title: 'Uploaded By',
      key: 'uploaded_by',
      render: (record: ProjectFile) => (
        <Text type="secondary">
          {record.uploaded_by_user?.full_name || record.uploaded_by_user?.email || 'Unknown'}
        </Text>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: ProjectFile) => (
        <Space>
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => handlePreview(record)}
            title="Preview"
          >
            Preview
          </Button>
          <Button
            type="text"
            icon={<DownloadOutlined />}
            onClick={() => handleDownload(record)}
          >
            Download
          </Button>
          <Popconfirm
            title="Delete File"
            description="Are you sure you want to delete this file?"
            onConfirm={() => handleDeleteFile(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
            >
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const uploadProps = {
    name: 'file',
    multiple: false,
    showUploadList: false,
    beforeUpload: (file: File) => {
      // Check file size (10MB limit)
      const isLt10M = file.size / 1024 / 1024 < 10;
      if (!isLt10M) {
        message.error('File must be smaller than 10MB!');
        return false;
      }
      
      handleUpload(file);
      return false; // Prevent default upload
    },
  };

  return (
    <Modal
      title={taskId ? "Task Files" : "Project Files"}
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={1100}
      style={{ top: 20 }}
    >
      {/* File Statistics */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card>
            <Statistic
              title="Total Files"
              value={totalFiles}
              prefix={<FileOutlined />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="Total Size"
              value={formatFileSize(totalSize)}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="File Types"
              value={fileTypes}
              prefix={<FileOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Upload Section */}
      <Card title="Upload Files" style={{ marginBottom: 24 }}>
        <Upload {...uploadProps}>
          <Button 
            icon={<UploadOutlined />} 
            loading={uploading}
            disabled={uploading}
          >
            {uploading ? 'Uploading...' : 'Click to Upload'}
          </Button>
        </Upload>
        {uploading && (
          <div style={{ marginTop: 16 }}>
            <Progress percent={uploadProgress} />
          </div>
        )}
        <div style={{ marginTop: 8 }}>
          <Text type="secondary">
            Maximum file size: 10MB. Supported formats: All file types.
          </Text>
        </div>
      </Card>

      {/* Files Table */}
      <Card title="Files">
        <Table
          columns={columns}
          dataSource={files}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} files`,
          }}
        />
      </Card>

      {/* File Preview Modal */}
      <FilePreview
        file={previewFile}
        projectId={projectId}
        isOpen={isPreviewOpen}
        onClose={() => {
          setIsPreviewOpen(false);
          setPreviewFile(null);
        }}
      />
    </Modal>
  );
}
