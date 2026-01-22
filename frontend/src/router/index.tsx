import { createBrowserRouter, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import positionRoutes from './positionRoutes';
import interviewRoutes from './interviewRoutes';
import PublicInterview from '../pages/interview/PublicInterview';
import InterviewRoom from '../pages/interview/InterviewRoom';
import Statistics from '../pages/statistics/Statistics';
import { useAuthStore } from '../store/useAuthStore';
import type { ReactNode } from 'react';

// 路由守卫：需要登录才能访问
const PrivateRoute = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated, token } = useAuthStore();
  
  if (!token && !isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

// 路由守卫：已登录则跳转到首页
const PublicRoute = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated } = useAuthStore();
  
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
};

const router = createBrowserRouter([
  {
    path: '/login',
    element: (
      <PublicRoute>
        <Login />
      </PublicRoute>
    ),
  },
  // 公开面试入口（无需登录）
  {
    path: '/interview/join/:code',
    element: <PublicInterview />,
  },
  // AI 面试房间（无需登录）
  {
    path: '/interview/room/:id',
    element: <InterviewRoom />,
  },
  {
    path: '/',
    element: (
      <PrivateRoute>
        <MainLayout />
      </PrivateRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: <Dashboard />,
        children: [
          ...positionRoutes,
          ...interviewRoutes,
          {
            path: 'statistics',
            element: <Statistics />,
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
]);

export default router;
