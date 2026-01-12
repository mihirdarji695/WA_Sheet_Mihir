import { useState, useEffect } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar
} from 'recharts';
import { Users, Send, AlertTriangle, Activity } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import styles from './AdminDashboard.module.css';

export default function AdminDashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const token = user?.token || localStorage.getItem('token');
                const res = await fetch('http://localhost:5000/api/admin/dashboard', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (res.ok) {
                    const data = await res.json();
                    setStats(data);
                }
            } catch (error) {
                console.error('Failed to fetch stats', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [user]);

    if (loading) {
        return <div className="flex h-full items-center justify-center">Loading stats...</div>;
    }

    if (!stats) return <div>Failed to load dashboard data.</div>;

    const StatCard = ({ title, value, icon: Icon, color, subtext }) => (
        <div className={styles.card}>
            <div className={styles.statHeader}>
                <div>
                    <p className={styles.statLabel}>{title}</p>
                    <p className={styles.statValue}>{value}</p>
                </div>
                <div className={`${styles.statIconWrap} ${color}`}>
                    <Icon className={styles.statIcon} />
                </div>
            </div>
            {subtext && <p className={styles.subtext}>{subtext}</p>}
        </div>
    );

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.headerTitle}>Dashboard Overview</h1>
                <span className={styles.headerMeta}>Last updated: {new Date().toLocaleTimeString()}</span>
            </div>

            {/* Stats Grid */}
            <div className={styles.statsGrid}>
                <StatCard
                    title="Total Users"
                    value={stats.users.total}
                    icon={Users}
                    color="bg-blue-500"
                    subtext={`${stats.users.active} Active Account(s)`}
                />
                <StatCard
                    title="Total Messages"
                    value={stats.messages.total}
                    icon={Send}
                    color="bg-green-500"
                    subtext={`${stats.messages.sent} Sent Successfully`}
                />
                <StatCard
                    title="Failed Messages"
                    value={stats.messages.failed}
                    icon={AlertTriangle}
                    color="bg-red-500"
                    subtext="Requires Attention"
                />
                <StatCard
                    title="System Health"
                    value="98%"
                    icon={Activity}
                    color="bg-purple-500"
                    subtext="All Systems Operational"
                />
            </div>

            {/* Charts Section */}
            <div className={styles.chartsGrid}>
                <div className={styles.chartCard}>
                    <h3 className={styles.chartTitle}>Message Traffic (Last 7 Days)</h3>
                    <div className={styles.plotArea}>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={stats.dailyUsage}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                <XAxis dataKey="_id" stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="count"
                                    stroke="#EF4444"
                                    strokeWidth={3}
                                    dot={{ fill: '#EF4444', strokeWidth: 2 }}
                                    activeDot={{ r: 8 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className={styles.chartCard}>
                    <h3 className={styles.chartTitle}>User Status Distribution</h3>
                    <div className={styles.plotCenter}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={[
                                { name: 'Active', value: stats.users.active, fill: '#10B981' },
                                { name: 'Inactive', value: stats.users.deactivated, fill: '#6B7280' }
                            ]}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="value" fill="#8884d8" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}
