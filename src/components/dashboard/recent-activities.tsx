import { Card, List, Avatar, Typography } from 'antd';
import { 
  PhoneOutlined, 
  MailOutlined, 
  TeamOutlined, 
  FileTextOutlined, 
  CheckCircleOutlined, 
  DollarOutlined,
  FileOutlined
} from '@ant-design/icons';
import { Activity } from '@/types';

const { Text } = Typography;

interface RecentActivitiesProps {
  activities: Activity[];
}

export function RecentActivities({ activities }: RecentActivitiesProps) {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'call':
        return <PhoneOutlined style={{ color: '#1890ff' }} />;
      case 'email':
        return <MailOutlined style={{ color: '#52c41a' }} />;
      case 'meeting':
        return <TeamOutlined style={{ color: '#fa8c16' }} />;
      case 'note':
        return <FileTextOutlined style={{ color: '#722ed1' }} />;
      case 'task':
        return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
      case 'deal-update':
        return <DollarOutlined style={{ color: '#faad14' }} />;
      default:
        return <FileOutlined style={{ color: '#666' }} />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Card title="Recent Activities">
      <List
        dataSource={activities}
        renderItem={(activity) => (
          <List.Item>
            <List.Item.Meta
              avatar={<Avatar icon={getActivityIcon(activity.type)} />}
              title={<Text strong>{activity.title}</Text>}
              description={
                <div>
                  {activity.description && (
                    <div style={{ marginBottom: 4 }}>
                      <Text type="secondary">{activity.description}</Text>
                    </div>
                  )}
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {formatDate(activity.createdAt)}
                  </Text>
                </div>
              }
            />
          </List.Item>
        )}
      />
    </Card>
  );
}
