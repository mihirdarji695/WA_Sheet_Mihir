import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import { Radio, CheckCircle, XCircle } from 'lucide-react';

const Dashboard = () => {
    const { user, logout, isExtensionInstalled } = useAuth();
    const [connection, setConnection] = useState(null);
    const [loading, setLoading] = useState(true);
    const [logs, setLogs] = useState([]);
    const [stats, setStats] = useState({});

    const fetchDashboardData = async () => {
        try {
            const token = user.token;
            const headers = { Authorization: `Bearer ${token}` };

            // Fetch Connection Status
            const connRes = await fetch('http://localhost:5000/api/connection', { headers });
            const connData = await connRes.json();
            setConnection(connRes.ok ? connData : null);

            // Fetch Stats
            const statsRes = await fetch('http://localhost:5000/api/usage/stats', { headers });
            if (statsRes.ok) setStats(await statsRes.json());

            // Fetch Logs
            const logRes = await fetch('http://localhost:5000/api/usage/logs', { headers });
            if (logRes.ok) {
                setLogs(await logRes.json());
            }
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
                {/* Stats Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                        <p className="text-gray-500 text-sm font-medium">Messages Today</p>
                        <h2 className="text-3xl font-bold text-gray-900 mt-2">{stats.sentToday || 0}</h2>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                        <p className="text-gray-500 text-sm font-medium">Failed</p>
                        <h2 className="text-3xl font-bold text-red-600 mt-2">{stats.failedToday || 0}</h2>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                        <p className="text-gray-500 text-sm font-medium">Monthly Usage</p>
                        <h2 className="text-3xl font-bold text-blue-600 mt-2">{stats.monthlyCount || 0}</h2>
                    </div>
                </div>

                {/* Connection & Sheet_Wa Status */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                    <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '1rem', border: '1px solid #E5E7EB', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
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

                    <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '1rem', border: '1px solid #E5E7EB' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <h3 className="font-bold text-lg" style={{ margin: 0 }}>Sheet_Wa Extension</h3>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: isExtensionInstalled ? '#10B981' : '#EF4444', fontWeight: '500', fontSize: '0.9rem' }}>
                                {isExtensionInstalled ? <CheckCircle size={18} /> : <XCircle size={18} />}
                                {isExtensionInstalled ? 'Active' : 'Not Detected'}
                            </div>
                        </div>
                        <p className="text-gray" style={{ fontSize: '0.95rem' }}>
                            Ready to track messages sent via Chrome Extension.
                        </p>
                    </div>
                </div>

                {/* Activity Log */}
                <div style={{ marginTop: '2rem', backgroundColor: 'white', padding: '1.5rem', borderRadius: '1rem', border: '1px solid #E5E7EB' }}>
                    <h3 className="font-bold text-lg mb-4">Message History</h3>
                    {logs.length > 0 ? (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                                <thead>
                                    <tr style={{ borderBottom: '2px solid #F3F4F6' }}>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', color: '#6B7280' }}>Time</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', color: '#6B7280' }}>Recipient</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', color: '#6B7280' }}>Status</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', color: '#6B7280' }}>Message</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', color: '#6B7280' }}>Source</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {logs.map((log, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid #F3F4F6' }}>
                                            <td style={{ padding: '0.75rem' }}>{new Date(log.createdAt || Date.now()).toLocaleTimeString()}</td>
                                            <td style={{ padding: '0.75rem' }}>{log.recipient}</td>
                                            <td style={{ padding: '0.75rem' }}>
                                                <span style={{
                                                    padding: '0.25rem 0.5rem',
                                                    borderRadius: '9999px',
                                                    backgroundColor: log.status === 'sent' ? '#D1FAE5' : '#FEE2E2',
                                                    color: log.status === 'sent' ? '#065F46' : '#991B1B',
                                                    fontSize: '0.75rem',
                                                    fontWeight: '600'
                                                }}>
                                                    {log.status ? log.status.toUpperCase() : 'UNKNOWN'}
                                                </span>
                                            </td>
                                            <td style={{ padding: '0.75rem', color: '#6B7280', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{decodeURIComponent(log.messageText || '')}</td>
                                            <td style={{ padding: '0.75rem', color: '#9CA3AF', fontSize: '0.8rem' }}>{log.clientMeta?.source || 'Web'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-8 text-gray-400">No messages sent yet. Use the Extension to start sending.</div>
                    )}
                </div>

            </div>

        </div>
    );
};

export default Dashboard;
