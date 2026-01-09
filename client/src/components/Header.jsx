import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Header = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <header style={{ borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, backgroundColor: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(8px)', zIndex: 100 }}>
            <div className="container flex items-center justify-between" style={{ height: '70px' }}>
                <Link to="/" className="flex items-center gap-2">
                    <div style={{ width: '30px', height: '30px', backgroundColor: 'var(--primary)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>S</div>
                    <span className="font-bold text-xl tracking-tight text-slate-800">SheetWA</span>
                </Link>

                <nav className="hidden md:flex">
                    <ul className="flex gap-8">
                        <li><a href="#features" className="text-gray hover:text-primary font-medium text-sm transition-colors">Features</a></li>
                        <li><Link to="/tools" className="text-gray hover:text-primary font-medium text-sm transition-colors">Tools</Link></li>
                        <li><a href="#resources" className="text-gray hover:text-primary font-medium text-sm transition-colors">Resources</a></li>
                        <li><Link to="/pricing" className="text-gray hover:text-primary font-medium text-sm transition-colors">Pricing</Link></li>
                    </ul>
                </nav>

                <div className="hidden md:flex items-center gap-4">
                    {user ? (
                        <>
                            <Link to="/dashboard" className="btn btn-primary">Dashboard</Link>
                            <button onClick={handleLogout} className="btn btn-outline">Logout</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-outline">Sign In</Link>
                            <Link to="/signup" className="btn btn-primary">Get Started</Link>
                        </>
                    )}
                </div>

                <button className="md:hidden text-gray focus:outline-none">
                    <Menu size={24} />
                </button>
            </div>
        </header>
    );
};

export default Header;
