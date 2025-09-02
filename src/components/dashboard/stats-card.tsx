import { Card, Statistic, Typography } from 'antd';

const { Text } = Typography;

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: React.ReactNode;
}

export function StatsCard({ title, value, change, changeType = 'neutral', icon }: StatsCardProps) {
  const getValueStyle = () => {
    switch (changeType) {
      case 'positive':
        return { color: '#52c41a' };
      case 'negative':
        return { color: '#ff4d4f' };
      default:
        return { color: '#666' };
    }
  };

  return (
    <Card>
      <Statistic
        title={title}
        value={value}
        prefix={icon}
        valueStyle={{ fontSize: 24, fontWeight: 'bold' }}
        suffix={change && (
          <Text style={getValueStyle()}>
            {change}
          </Text>
        )}
      />
    </Card>
  );
}
