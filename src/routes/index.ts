import UserCabinet from '../views/UserCabinet';
import { nanoid } from 'nanoid';
import type { AppRoute } from '../types';

// Icons
import { FaHome } from 'react-icons/fa';

const routes: AppRoute[] = [
    {
        id: nanoid(),
        name: 'Home',
        path: '/user-cabinet',
        element: UserCabinet,
        icon: FaHome,
        hidden: true,
    },
];

export default routes;
