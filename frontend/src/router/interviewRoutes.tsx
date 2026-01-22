import type { RouteObject } from 'react-router-dom';
import InterviewList from '../pages/interview/InterviewList';
import InterviewDetail from '../pages/interview/InterviewDetail';
import InterviewReport from '../pages/report/InterviewReport';

const interviewRoutes: RouteObject[] = [
  {
    path: 'interviews',
    element: <InterviewList />,
  },
  {
    path: 'interviews/:id',
    element: <InterviewDetail />,
  },
  {
    path: 'reports/:interviewId',
    element: <InterviewReport />,
  },
];

export default interviewRoutes;
