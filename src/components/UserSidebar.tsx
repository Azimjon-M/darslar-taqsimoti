// src/components/Sidebar.tsx
import { useEffect, useMemo, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router';
import routes from '../routes'; // default export bo‘lsa
import { logout } from '../services/auth';
import { JSX } from 'react';

type Role = 'teacher' | 'boshliq' | 'superadmin' | 'public';

type UserLite = {
    name?: string | null;
    username?: string | null;
    role?: Role;
};

function useUserLite(): UserLite {
    const [u, setU] = useState<UserLite>({});
    useEffect(() => {
        setU({
            name: localStorage.getItem('full_name'),
            username: localStorage.getItem('username'),
            role: (localStorage.getItem('role') as Role) ?? 'public',
        });
    }, []);
    return u;
}

export default function Sidebar() {
    const navigate = useNavigate();
    const location = useLocation();
    const user = useUserLite();
    const [isOpen, setIsOpen] = useState(false); // mobile drawer

    // Rol bo‘yicha menyularni tayyorlash:
    const menuItems = useMemo(() => {
        const role = user.role ?? 'public';
        return routes.filter((r) => {
            // yashirinlarni va login/404 ni ko‘rsatmaymiz
            if (r.hidden) return false;
            if (r.path === '/login') return false;
            // public yoki rolga mos bo‘lsa
            return r.roles?.includes('public') || r.roles?.includes(role);
        });
    }, [user.role]);

    const handleLogout = async () => {
        await logout({ server: false }); // hozircha backend’siz
        navigate('/login', { replace: true });
    };

    // Link bosilganda mobil menyuni yopamiz
    const closeOnNavigate = () => setIsOpen(false);

    // Active link class helper
    const linkClasses = (active: boolean) =>
        `group flex items-center justify-between px-3 py-2 text-sm rounded-lg transition-colors w-full
    ${
        active
            ? 'bg-primary/10 text-primary'
            : 'text-base-content hover:bg-base-200'
    }`;

    return (
        <>
            {/* Mobile: toggle button (fixed) */}
            <button
                className="md:hidden fixed top-3 left-3 z-50 btn btn-ghost btn-sm"
                onClick={() => setIsOpen(true)}
                aria-label="Open sidebar"
            >
                {/* oddiy hamburger */}
                <span className="i-[ ] w-5 h-5">
                    <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                    >
                        <path
                            strokeWidth="2"
                            strokeLinecap="round"
                            d="M3 6h18M3 12h18M3 18h18"
                        />
                    </svg>
                </span>
            </button>

            {/* Desktop sidebar */}
            <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-base-100 border-r border-base-300">
                <SidebarBody
                    menuItems={menuItems}
                    user={user}
                    onLinkClick={closeOnNavigate}
                    onLogout={handleLogout}
                    isMobile={false}
                    linkClasses={linkClasses}
                    locationPathname={location.pathname}
                />
            </aside>

            {/* Mobile drawer */}
            <div
                className={`md:hidden fixed inset-y-0 left-0 z-40 w-64 bg-base-100 border-r border-base-300 transform transition-transform duration-300 ${
                    isOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="flex items-center justify-between px-4 py-3 border-b border-base-300">
                    <div>
                        <h2 className="text-base font-semibold">
                            Dars boshqaruvi
                        </h2>
                        {user.name ? (
                            <span className="badge badge-outline mt-1">
                                {user.name}
                            </span>
                        ) : null}
                    </div>
                    <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setIsOpen(false)}
                        aria-label="Close sidebar"
                    >
                        <svg
                            viewBox="0 0 24 24"
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                        >
                            <path
                                strokeWidth="2"
                                strokeLinecap="round"
                                d="M6 6l12 12M18 6l-12 12"
                            />
                        </svg>
                    </button>
                </div>

                <SidebarBody
                    menuItems={menuItems}
                    user={user}
                    onLinkClick={() => {
                        closeOnNavigate();
                        setIsOpen(false);
                    }}
                    onLogout={() => {
                        setIsOpen(false);
                        handleLogout();
                    }}
                    isMobile
                    linkClasses={linkClasses}
                    locationPathname={location.pathname}
                />
            </div>
        </>
    );
}

type SidebarBodyProps = {
    menuItems: Array<{
        id: string;
        name: string;
        path: string;
        icon: unknown | null; // routes dagi icon (react-icons yoki lucide), null bo‘lishi mumkin
    }>;
    user: UserLite;
    onLinkClick: () => void;
    onLogout: () => void;
    isMobile: boolean;
    linkClasses: (active: boolean) => string;
    locationPathname: string;
};

function SidebarBody({
    menuItems,
    user,
    onLinkClick,
    onLogout,
    isMobile,
    linkClasses,
    locationPathname,
}: SidebarBodyProps) {
    return (
        <div className="flex flex-col h-full">
            {/* Header (desktop) */}
            {!isMobile && (
                <div className="px-4 py-4 border-b border-base-300">
                    <h2 className="text-lg font-semibold">Dars boshqaruvi</h2>
                    {user.name ? (
                        <div className="mt-1">
                            <span className="badge badge-outline">
                                {user.name}
                            </span>
                        </div>
                    ) : null}
                </div>
            )}

            {/* Nav */}
            <nav className="flex-1 px-3 py-4 space-y-2 overflow-y-auto">
                {menuItems.map((item) => {
                    const Icon = item.icon as (props: {
                        className?: string;
                        size?: number;
                    }) => JSX.Element;
                    const isActive =
                        item.path === '/'
                            ? locationPathname === '/'
                            : locationPathname.startsWith(item.path);

                    return (
                        <NavLink
                            key={item.id}
                            to={item.path}
                            className={linkClasses(isActive)}
                            onClick={onLinkClick}
                        >
                            <span className="flex items-center">
                                {Icon ? (
                                    <Icon
                                        className={`mr-3 h-5 w-5 ${
                                            isActive
                                                ? 'text-primary'
                                                : 'text-base-content/60'
                                        }`}
                                    />
                                ) : (
                                    <span
                                        className={`mr-3 h-5 w-5 rounded bg-base-300 ${
                                            isActive ? 'bg-primary/30' : ''
                                        }`}
                                    />
                                )}
                                <span className="truncate">{item.name}</span>
                            </span>
                        </NavLink>
                    );
                })}
            </nav>

            {/* Footer / Logout */}
            <div className="px-3 pb-4 border-t border-base-300">
                <button
                    onClick={onLogout}
                    className="btn btn-ghost w-full justify-start text-error hover:bg-error/10"
                >
                    <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5 mr-2"
                        fill="none"
                        stroke="currentColor"
                    >
                        <path
                            strokeWidth="2"
                            strokeLinecap="round"
                            d="M16 17l5-5-5-5M21 12H9"
                        />
                        <path
                            strokeWidth="2"
                            strokeLinecap="round"
                            d="M13 21H6a2 2 0 01-2-2V5a2 2 0 012-2h7"
                        />
                    </svg>
                    Chiqish
                </button>
                {user.username && (
                    <div className="mt-2 text-xs text-base-content/60">
                        @{user.username} • {user.role ?? 'public'}
                    </div>
                )}
            </div>
        </div>
    );
}
