import { Spin } from 'antd';

interface LoadingProps {
  tip?: string;
  fullScreen?: boolean;
}

const Loading = ({ tip = '加载中...', fullScreen = false }: LoadingProps) => {
  if (fullScreen) {
    return (
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          background: 'rgba(255, 255, 255, 0.8)',
          zIndex: 9999,
        }}
      >
        <Spin size="large" tip={tip} />
      </div>
    );
  }

  return (
    <div style={{ textAlign: 'center', padding: '50px 0' }}>
      <Spin size="large" tip={tip} />
    </div>
  );
};

export default Loading;
