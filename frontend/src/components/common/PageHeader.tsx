import { Typography, Space, Button } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import type { ReactNode } from 'react';

const { Title } = Typography;

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  extra?: ReactNode;
}

const PageHeader = ({ title, subtitle, onBack, extra }: PageHeaderProps) => {
  return (
    <div
      style={{
        marginBottom: 24,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
      }}
    >
      <Space direction="vertical" size={4}>
        <Space>
          {onBack && (
            <Button type="text" icon={<ArrowLeftOutlined />} onClick={onBack} />
          )}
          <Title level={4} style={{ margin: 0 }}>
            {title}
          </Title>
        </Space>
        {subtitle && (
          <span style={{ color: '#666', fontSize: 14 }}>{subtitle}</span>
        )}
      </Space>
      {extra && <div>{extra}</div>}
    </div>
  );
};

export default PageHeader;
