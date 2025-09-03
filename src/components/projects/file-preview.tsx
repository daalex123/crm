'use client';

import { useState, useEffect } from 'react';
import { 
  Modal, 
  Button, 
  Space, 
  Typography, 
  message,
  Spin,
  Tag,
  Row,
  Col,
  Statistic,
  Avatar
} from 'antd';
import { 
  DownloadOutlined,
  EyeOutlined,
  FileOutlined,
  FileImageOutlined,
  FilePdfOutlined,
  FileTextOutlined,
  FileExcelOutlined,
  FileWordOutlined,
  FileZipOutlined,
  CloseOutlined
} from '@ant-design/icons';
import { ProjectFile } from '@/types';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

interface FilePreviewProps {
  file: ProjectFile | null;
  projectId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function FilePreview({ file, projectId, isOpen, onClose }: FilePreviewProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && file) {
      generatePreview();
    } else {
      setPreviewUrl(null);
      setError(null);
    }
  }, [isOpen, file]);

  // Cleanup blob URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const generatePreview = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const fileType = file.file_type?.toLowerCase() || '';
      
      // For images, create a direct URL
      if (fileType.startsWith('image/')) {
        const response = await fetch(`/api/projects/${projectId}/files/${file.id}/preview`);
        if (response.ok) {
          const blob = await response.blob();
          const url = URL.createObjectURL(blob);
          setPreviewUrl(url);
        } else {
          setError('Failed to load image preview');
        }
      }
      // For PDFs, create a blob URL
      else if (fileType === 'application/pdf') {
        const response = await fetch(`/api/projects/${projectId}/files/${file.id}/preview`);
        if (response.ok) {
          const blob = await response.blob();
          const url = URL.createObjectURL(blob);
          setPreviewUrl(url);
        } else {
          setError('Failed to load PDF preview');
        }
      }
      // For text files, fetch and display content
      else if (fileType.startsWith('text/')) {
        const response = await fetch(`/api/projects/${projectId}/files/${file.id}/preview`);
        if (response.ok) {
          const text = await response.text();
          setPreviewUrl(`data:text/plain;charset=utf-8,${encodeURIComponent(text)}`);
        } else {
          setError('Failed to load text preview');
        }
      }
      // For other file types, show file info only
      else {
        setPreviewUrl(null);
      }
    } catch (err) {
      console.error('Error generating preview:', err);
      setError('Failed to generate preview');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!file) return;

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
      message.success('File downloaded successfully');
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

  const renderPreview = () => {
    if (!file) return null;

    const fileType = file.file_type?.toLowerCase() || '';

    if (loading) {
      return (
        <div style={{ 
          textAlign: 'center', 
          padding: '60px 20px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%'
        }}>
          <Spin size="large" />
          <div style={{ marginTop: 16 }}>
            <Text style={{ fontSize: '16px' }}>Loading preview...</Text>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div style={{ 
          textAlign: 'center', 
          padding: '60px 20px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%'
        }}>
          <FileOutlined style={{ fontSize: 48, color: '#ff4d4f', marginBottom: '16px' }} />
          <div style={{ marginBottom: '8px' }}>
            <Text type="danger" style={{ fontSize: '16px' }}>Preview Error</Text>
          </div>
          <div>
            <Text type="secondary" style={{ fontSize: '14px' }}>{error}</Text>
          </div>
          <div style={{ marginTop: '16px' }}>
            <Button type="primary" icon={<DownloadOutlined />} onClick={handleDownload}>
              Download Instead
            </Button>
          </div>
        </div>
      );
    }

    // Image preview
    if (fileType.startsWith('image/') && previewUrl) {
      return (
        <div style={{ 
          width: '100%', 
          height: '100%', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          padding: '20px'
        }}>
          <img 
            src={previewUrl} 
            alt={file.file_name}
            style={{ 
              maxWidth: '100%', 
              maxHeight: '100%', 
              objectFit: 'contain',
              borderRadius: 8,
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}
          />
        </div>
      );
    }

    // PDF preview
    if (fileType === 'application/pdf' && previewUrl) {
      return (
        <div style={{ 
          width: '100%', 
          height: '100%', 
          minHeight: '400px'
        }}>
          <iframe
            src={previewUrl}
            style={{ 
              width: '100%', 
              height: '100%', 
              border: 'none',
              borderRadius: 8
            }}
            title={file.file_name}
          />
        </div>
      );
    }

    // Text preview
    if (fileType.startsWith('text/') && previewUrl) {
      return (
        <div style={{ 
          width: '100%', 
          height: '100%', 
          minHeight: '400px',
          overflow: 'auto',
          backgroundColor: '#f5f5f5',
          padding: 16,
          borderRadius: 8,
          fontFamily: 'monospace',
          fontSize: 14,
          whiteSpace: 'pre-wrap'
        }}>
          <iframe
            src={previewUrl}
            style={{ 
              width: '100%', 
              height: '100%', 
              border: 'none'
            }}
            title={file.file_name}
          />
        </div>
      );
    }

    // No preview available
    return (
      <div style={{ 
        textAlign: 'center', 
        padding: '60px 20px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%'
      }}>
        <div style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }}>
          {getFileIcon(file.file_type || '')}
        </div>
        <div style={{ marginBottom: '8px' }}>
          <Text type="secondary" style={{ fontSize: '16px' }}>Preview not available</Text>
        </div>
        <div>
          <Text type="secondary" style={{ fontSize: '14px' }}>This file type cannot be previewed in the browser</Text>
        </div>
        <div style={{ marginTop: '16px' }}>
          <Button type="primary" icon={<DownloadOutlined />} onClick={handleDownload}>
            Download to View
          </Button>
        </div>
      </div>
    );
  };

  if (!file) return null;

  return (
    <Modal
      title={
        <Space>
          {getFileIcon(file.file_type || '')}
          <span>{file.file_name}</span>
        </Space>
      }
      open={isOpen}
      onCancel={onClose}
      footer={[
        <Button key="download" type="primary" icon={<DownloadOutlined />} onClick={handleDownload}>
          Download
        </Button>,
        <Button key="close" onClick={onClose}>
          Close
        </Button>
      ]}
      width={900}
      style={{ top: 20 }}
      bodyStyle={{ padding: '24px' }}
    >
      {/* File Information */}
      <div style={{ 
        backgroundColor: '#f5f5f5', 
        padding: '16px', 
        borderRadius: '8px', 
        marginBottom: '20px' 
      }}>
        <Row gutter={[16, 8]}>
          <Col span={6}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>File Size</div>
              <div style={{ fontSize: '14px', fontWeight: '500' }}>{formatFileSize(file.file_size || 0)}</div>
            </div>
          </Col>
          <Col span={6}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>File Type</div>
              <Tag size="small">{getFileExtension(file.file_name, file.file_type)}</Tag>
            </div>
          </Col>
          <Col span={6}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Uploaded</div>
              <div style={{ fontSize: '14px', fontWeight: '500' }}>{dayjs(file.uploaded_at).format('MMM DD, YYYY')}</div>
            </div>
          </Col>
          <Col span={6}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Uploaded By</div>
              <Space size="small">
                <Avatar size="small">
                  {file.uploaded_by_user?.full_name?.charAt(0) || 
                   file.uploaded_by_user?.email?.charAt(0) || 'U'}
                </Avatar>
                <Text style={{ fontSize: '12px' }}>
                  {file.uploaded_by_user?.full_name || 
                   file.uploaded_by_user?.email || 'Unknown User'}
                </Text>
              </Space>
            </div>
          </Col>
        </Row>
        
        {/* File Description */}
        {file.description && (
          <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #e8e8e8' }}>
            <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Description</div>
            <Text style={{ fontSize: '14px' }}>{file.description}</Text>
          </div>
        )}
      </div>

      {/* Preview Content */}
      <div style={{ 
        border: '1px solid #d9d9d9', 
        borderRadius: 8, 
        padding: 0,
        backgroundColor: '#fff',
        minHeight: '400px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {renderPreview()}
      </div>
    </Modal>
  );
}
