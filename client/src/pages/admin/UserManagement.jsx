import { useState, useEffect } from 'react';
import {
    Search, UserX, UserCheck, Trash2, MoreVertical
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import styles from './UserManagement.module.css';

export default function UserManagement() {
    const { user } = useAuth();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const token = user?.token || localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/admin/users?pageNumber=${page}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) {
                setUsers(data.users);
                setPage(data.page);
                setTotalPages(data.pages);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [page, user]);

    const toggleStatus = async (userId, currentStatus) => {
        if (!window.confirm(`Are you sure you want to ${currentStatus ? 'deactivate' : 'activate'} this user?`)) return;

        try {
            const token = user?.token || localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/admin/users/${userId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ isActive: !currentStatus })
            });
            if (res.ok) {
                fetchUsers(); // Refresh list
            }
        } catch (error) {
            console.error(error);
        }
    };

    const deleteUser = async (userId) => {
        if (!window.confirm('Are you sure? This action cannot be undone.')) return;

        try {
            const token = user?.token || localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/admin/users/${userId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                fetchUsers();
            }
        } catch (error) {
            console.error(error);
        }
    };

    const filteredUsers = users.filter(u =>
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>User Management</h1>
                <div className={styles.searchWrap}>
                    <Search className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search users..."
                        className={styles.searchInput}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className={styles.tableCard}>
                <div className={styles.tableWrap}>
                    <table className={styles.table}>
                        <thead className={styles.thead}>
                            <tr>
                                <th className={styles.th}>User</th>
                                <th className={styles.th}>Role</th>
                                <th className={styles.th}>Status</th>
                                <th className={styles.th}>Joined</th>
                                <th className={styles.th + " text-right"}>Actions</th>
                            </tr>
                        </thead>
                        <tbody className={styles.tbody}>
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">Loading users...</td>
                                </tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">No users found</td>
                                </tr>
                            ) : (
                                filteredUsers.map((u) => (
                                    <tr key={u._id} className={styles.rowHover}>
                                        <td className={styles.cell}>
                                            <div className="flex items-center">
                                                <div className={styles.avatar}>
                                                    {u.name.charAt(0)}
                                                </div>
                                                <div className="ml-4">
                                                    <div className={styles.userName}>{u.name}</div>
                                                    <div className={styles.userEmail}>{u.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className={styles.cell}>
                                            <span className={`${styles.badge} ${u.role === 'admin' ? styles.badgeAdmin : styles.badgeUser}`}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className={styles.cell}>
                                            <span className={`${styles.badge} ${u.isActive ? styles.badgeActive : styles.badgeSuspended}`}>
                                                {u.isActive ? 'Active' : 'Suspended'}
                                            </span>
                                        </td>
                                        <td className={`${styles.cell} ${styles.dateCell}`}>
                                            {new Date(u.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className={`${styles.cell} ${styles.actionsCell}`}>
                                            <button
                                                onClick={() => toggleStatus(u._id, u.isActive)}
                                                className={u.isActive ? styles.actionToggleSuspend : styles.actionToggleActive}
                                                title={u.isActive ? "Suspend User" : "Activate User"}
                                            >
                                                {u.isActive ? <UserX className={styles.icon} /> : <UserCheck className={styles.icon} />}
                                            </button>
                                            <button
                                                onClick={() => deleteUser(u._id)}
                                                className={styles.actionDelete}
                                                title="Delete User"
                                            >
                                                <Trash2 className={styles.icon} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
