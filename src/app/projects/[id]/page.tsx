'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { AuthGuard } from '@/components/auth/auth-guard';
import { PermissionGuard } from '@/components/auth/permission-guard';
import { ProjectDetails } from '@/components/projects/project-details';
import { Project } from '@/types';
import { Button, message, Spin } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  const projectId = params.id as string;

  useEffect(() => {
    if (projectId) {
      fetchProject();
    }
  }, [projectId]);

  const fetchProject = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/projects/${projectId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch project');
      }
      const data = await response.json();
      setProject(data);
    } catch (error) {
      console.error('Error fetching project:', error);
      message.error('Failed to fetch project');
      router.push('/projects');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    // Navigate to edit page or open edit modal
    // For now, we'll just show a message
    message.info('Edit functionality will be implemented');
  };

  const handleBack = () => {
    router.push('/projects');
  };

  if (loading) {
    return (
      <AuthGuard>
        <PermissionGuard permission="projects.read">
          <MainLayout>
            <div style={{ padding: '24px', textAlign: 'center' }}>
              <Spin size="large" />
            </div>
          </MainLayout>
        </PermissionGuard>
      </AuthGuard>
    );
  }

  if (!project) {
    return (
      <AuthGuard>
        <PermissionGuard permission="projects.read">
          <MainLayout>
            <div style={{ padding: '24px', textAlign: 'center' }}>
              <h2>Project not found</h2>
              <Button onClick={handleBack}>Back to Projects</Button>
            </div>
          </MainLayout>
        </PermissionGuard>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <PermissionGuard permission="projects.read">
        <MainLayout>
          <div style={{ padding: '24px' }}>
            <div style={{ marginBottom: '24px' }}>
              <Button 
                icon={<ArrowLeftOutlined />} 
                onClick={handleBack}
                style={{ marginBottom: '16px' }}
              >
                Back to Projects
              </Button>
            </div>
            <ProjectDetails 
              project={project} 
              onEdit={handleEdit}
            />
          </div>
        </MainLayout>
      </PermissionGuard>
    </AuthGuard>
  );
}
