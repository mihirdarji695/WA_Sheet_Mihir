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
        <header style={{ borderBottom: '1px solid #E5E7EB', position: 'sticky', top: 0, backgroundColor: 'white', zIndex: 50 }}>
            <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '80px' }}>
                <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {/* Logo Placeholder - would be an image in real app */}
                    <div style={{ width: '32px', height: '32px', backgroundColor: '#2563EB', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>S</div>
                    <span style={{ fontWeight: 'bold', fontSize: '1.25rem' }}>SheetWA</span>
                </Link>

                <nav className="hidden md:flex" style={{ display: 'none' }}>
                    <ul style={{ display: 'flex', gap: '32px' }}>
                        <li><a href="#features" className="text-gray hover:text-primary">Features</a></li>
                        <li><Link to="/tools" className="text-gray hover:text-primary">Tools</Link></li>
                        <li><a href="#resources" className="text-gray hover:text-primary">Resources</a></li>
                        <li><Link to="/pricing" className="text-gray hover:text-primary">Pricing</Link></li>
                    </ul>
                </nav>

                {/* Desktop Nav Hack via styles injection for now or assume desktop first -> I'll fix in CSS */}
                <style>{`
          @media(min-width: 768px) {
            .hidden.md\\:flex { display: flex !important; }
            .mobile-menu-btn { display: none !important; }
          }
        `}</style>

                <div className="hidden md:flex" style={{ gap: '16px', alignItems: 'center' }}>
                    {user ? (
                        <>
                            <Link to="/dashboard" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>Dashboard</Link>
                            <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>Logout</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>Login</Link>
                            <Link to="/signup" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>Get Started</Link>
                        </>
                    )}
                </div>

                <button className="mobile-menu-btn" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                    <Menu size={24} />
                </button>
            </div>
        </header>
    );
};

export default Header;
