import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import CreateCampaignModal from '../components/CreateCampaignModal';
import { Plus, Radio, RefreshCcw } from 'lucide-react';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const [campaigns, setCampaigns] = useState([]);
    const [connection, setConnection] = useState(null);
    const [loading, setLoading] = useState(true);

    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchDashboardData = async () => {
        try {
            const token = user.token;
            const headers = { Authorization: `Bearer ${token}` };

            // Fetch Campaigns
            const campRes = await fetch('http://localhost:5000/api/campaigns', { headers });
            const campData = await campRes.json();
            setCampaigns(campData);

            // Fetch Connection Status
            const connRes = await fetch('http://localhost:5000/api/connection', { headers });
            const connData = await connRes.json();
            setConnection(connData);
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

                {/* Campaigns Section */}
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Your Campaigns</h2>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="btn btn-primary"
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0.5rem 1rem' }}
                    >
                        <Plus size={18} /> New Campaign
                    </button>
                </div>

                {loading ? (
                    <div>Loading...</div>
                ) : campaigns.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '4rem', backgroundColor: 'white', borderRadius: '1rem', border: '1px dashed #E5E7EB' }}>
                        <p className="text-gray mb-4">No campaigns found.</p>
                        <button onClick={() => setIsModalOpen(true)} className="btn btn-primary">Create your first campaign</button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                        {campaigns.map(camp => (
                            <div key={camp._id} style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '1rem', border: '1px solid #E5E7EB' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', alignItems: 'flex-start' }}>
                                    <h3 className="font-bold text-lg" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '70%' }}>{camp.name}</h3>
                                    <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '999px', backgroundColor: '#EFF6FF', color: '#2563EB', textTransform: 'uppercase' }}>{camp.status}</span>
                                </div>
                                <p className="text-gray" style={{ fontSize: '0.875rem', marginBottom: '1rem' }}>
                                    Template: "{camp.messageTemplate.substring(0, 30)}..."
                                </p>
                                <div style={{ borderTop: '1px solid #F3F4F6', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: '#6B7280' }}>
                                    <span>Total: {camp.totalContacts || 0}</span>
                                    <span className="text-primary">Sent: {camp.sentCount || 0}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

            </div>

            <CreateCampaignModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onCreate={handleCreateCampaign}
            />
        </div>
    );
};

export default Dashboard;
