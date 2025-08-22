import type { ComponentType } from 'react';
import { Routes, Route, Navigate } from 'react-router';

import UserRoot from '../roots/User';
import Login from '../views//Login';

import routes from '../routes/index';

const App = () => {
    return (
        <Routes>
            {/* User routes */}
            <Route element={<UserRoot />}>
                {routes.map((route) => {
                    const ElementRoute =
                        route.element as ComponentType<unknown>;
                    return (
                        <Route
                            key={route.id}
                            path={route.path}
                            element={<ElementRoute />}
                        />
                    );
                })}
            </Route>
            {/* Home page to Login */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            {/* Login */}
            <Route path="/login" element={<Login />} />
            {/* Error pages */}
            <Route
                path="/not-authorized"
                element={<div>401 not authorized</div>}
            />
            <Route path="*" element={<div>404 not found</div>} />
        </Routes>
    );
};

export default App;
