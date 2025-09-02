import { Card, Progress, Typography, Row, Col } from 'antd';

const { Title, Text } = Typography;

interface DealsPipelineProps {
  dealsByStage: Record<string, number>;
}

export function DealsPipeline({ dealsByStage }: DealsPipelineProps) {
  const stages = [
    { key: 'lead', label: 'Lead', color: '#d9d9d9' },
    { key: 'qualified', label: 'Qualified', color: '#1890ff' },
    { key: 'proposal', label: 'Proposal', color: '#faad14' },
    { key: 'negotiation', label: 'Negotiation', color: '#fa8c16' },
    { key: 'closed-won', label: 'Closed Won', color: '#52c41a' },
    { key: 'closed-lost', label: 'Closed Lost', color: '#ff4d4f' },
  ];

  const totalDeals = Object.values(dealsByStage).reduce((sum, count) => sum + count, 0);

  return (
    <Card title="Deals Pipeline">
      <div style={{ marginTop: 16 }}>
        {stages.map((stage) => {
          const count = dealsByStage[stage.key] || 0;
          const percentage = totalDeals > 0 ? (count / totalDeals) * 100 : 0;
          
          return (
            <div key={stage.key} style={{ marginBottom: 16 }}>
              <Row justify="space-between" align="middle" style={{ marginBottom: 8 }}>
                <Col>
                  <Text strong>{stage.label}</Text>
                </Col>
                <Col>
                  <Text>{count}</Text>
                </Col>
              </Row>
              <Progress
                percent={percentage}
                strokeColor={stage.color}
                showInfo={false}
                size="small"
              />
            </div>
          );
        })}
      </div>
    </Card>
  );
}
