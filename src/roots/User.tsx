import React from 'react';
import { Outlet } from 'react-router';

const User = () => {
    return (
        <div>
            <div>
                User Sidebar
            </div>
            <div>
                <Outlet />
            </div>
        </div>
    );
};

export default User;
