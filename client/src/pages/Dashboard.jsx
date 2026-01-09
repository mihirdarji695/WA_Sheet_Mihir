import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import { Radio } from 'lucide-react';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const [connection, setConnection] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchDashboardData = async () => {
        try {
            const token = user.token;
            const headers = { Authorization: `Bearer ${token}` };

            // Fetch Connection Status
            const connRes = await fetch('http://localhost:5000/api/connection', { headers });
            const connData = await connRes.json();
            setConnection(connRes.ok ? connData : null);
        } catch (error) {
            console.error("Error fetching dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchDashboardData();
        }
    }, [user]);

    const handleSimulateScan = async () => {
        try {
            await fetch('http://localhost:5000/api/connection/scan', {
                method: 'POST',
                headers: { Authorization: `Bearer ${user.token}` }
            });
            fetchDashboardData();
        } catch (e) { console.error(e); }
    };

    const handleCreateCampaign = async (campaignData) => {
        try {
            await fetch('http://localhost:5000/api/campaigns', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${user.token}`
                },
                body: JSON.stringify(campaignData)
            });
            fetchDashboardData();
        } catch (e) { console.error(e); }
    };

    return (
        <div style={{ backgroundColor: '#F9FAFB', minHeight: '100vh' }}>
            <Header />
            <div className="container section" style={{ paddingTop: '2rem' }}>
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-2xl font-bold">Welcome, {user?.name}</h1>
                    <button onClick={logout} className="btn btn-outline" style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}>Logout</button>
                </div>

                {/* Connection Status Card */}
                <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '1rem', border: '1px solid #E5E7EB', marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                        <h3 className="font-bold text-lg mb-2">WhatsApp Connection</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: connection?.status === 'connected' ? '#10B981' : '#EF4444' }}></div>
                            <span style={{ textTransform: 'capitalize' }}>{connection?.status || 'Unknown'}</span>
                        </div>
                    </div>

                    {connection?.status !== 'connected' ? (
                        <button onClick={handleSimulateScan} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Radio size={18} /> Simulate QR Scan
                        </button>
                    ) : (
                        <div className="text-primary font-bold">Connected as {connection?.phoneNumber}</div>
                    )}
                </div>

                {/* Product Focus: Sheet_Wa summary */}
                <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '1rem', border: '1px solid #E5E7EB' }}>
                    <h3 className="font-bold text-lg mb-2">Sheet_Wa</h3>
                    <p className="text-gray" style={{ fontSize: '0.95rem' }}>
                        Use Tools → Bulk Messaging to queue recipients and message text. Load the Chrome extension to send via WhatsApp Web.
                    </p>
                </div>

            </div>

        </div>
    );
};

export default Dashboard;
