import { useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    LayoutDashboard,
    Users,
    LogOut,
    Menu,
    X,
    ShieldCheck
} from 'lucide-react';

export default function AdminLayout() {
    const { logout, user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/admin-login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <div className="flex h-screen bg-gray-100">
            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 text-white transform transition-transform duration-200 ease-in-out lg:relative lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <div className="flex h-16 items-center px-6 border-b border-gray-800">
                    <ShieldCheck className="h-8 w-8 text-red-500 mr-2" />
                    <span className="text-xl font-bold">AdminPanel</span>
                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="ml-auto lg:hidden"
                    >
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <nav className="mt-6 px-4 space-y-2">
                    <Link
                        to="/admin/dashboard"
                        className={`flex items-center px-4 py-3 rounded-lg transition-colors ${isActive('/admin/dashboard')
                            ? 'bg-red-600 text-white'
                            : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                            }`}
                    >
                        <LayoutDashboard className="h-5 w-5 mr-3" />
                        Dashboard
                    </Link>

                    <Link
                        to="/admin/users"
                        className={`flex items-center px-4 py-3 rounded-lg transition-colors ${isActive('/admin/users')
                            ? 'bg-red-600 text-white'
                            : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                            }`}
                    >
                        <Users className="h-5 w-5 mr-3" />
                        User Management
                    </Link>
                </nav>

                <div className="absolute bottom-0 w-full p-4 border-t border-gray-800">
                    <div className="flex items-center mb-4 px-2">
                        <div className="h-8 w-8 rounded-full bg-gray-700 flex items-center justify-center text-sm font-bold">
                            {user?.name?.charAt(0) || 'A'}
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium">{user?.name || 'Admin'}</p>
                            <p className="text-xs text-gray-500">Super Admin</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center px-4 py-2 text-sm text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                    >
                        <LogOut className="h-4 w-4 mr-3" />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="flex h-16 items-center justify-between bg-white px-6 shadow-sm lg:hidden">
                    <button onClick={() => setSidebarOpen(true)}>
                        <Menu className="h-6 w-6 text-gray-600" />
                    </button>
                    <span className="font-semibold text-gray-800">Admin Portal</span>
                    <div className="w-6" /> {/* Spacer */}
                </header>

                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
