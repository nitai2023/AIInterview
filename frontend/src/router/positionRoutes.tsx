import type { RouteObject } from 'react-router-dom';
import { PositionList, PositionForm, PositionDetail } from '../pages/position';

const positionRoutes: RouteObject[] = [
  {
    path: 'positions',
    element: <PositionList />,
  },
  {
    path: 'positions/create',
    element: <PositionForm mode="create" />,
  },
  {
    path: 'positions/:id',
    element: <PositionDetail />,
  },
  {
    path: 'positions/:id/edit',
    element: <PositionForm mode="edit" />,
  },
];

export default positionRoutes;
