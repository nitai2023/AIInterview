import { Card, Statistic } from 'antd';
import type { ReactNode } from 'react';

interface StatCardProps {
  title: string;
  value: number | string;
  prefix?: ReactNode;
  suffix?: string;
  color?: string;
  loading?: boolean;
}

const StatCard = ({ title, value, prefix, suffix, color, loading }: StatCardProps) => {
  return (
    <Card>
      <Statistic
        title={title}
        value={value}
        prefix={prefix}
        suffix={suffix}
        loading={loading}
        valueStyle={{ color }}
      />
    </Card>
  );
};

export default StatCard;
