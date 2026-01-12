import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Lock, ShieldAlert } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import styles from "./AdminLogin.module.css";

export default function AdminLogin() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");

        try {
            const result = await login(email, password);

            if (result.success) {
                if (result.user.role === 'admin') {
                    navigate("/admin/dashboard");
                } else {
                    setError("Access denied. Not an admin.");
                    // Optional: Logout immediately if we don't want them logged in as user
                    // logout(); 
                }
            } else {
                setError(result.message || "Login failed");
            }
        } catch (err) {
            setError("Something went wrong. Please try again.");
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <div className="text-center">
                    <div className={styles.iconWrap}>
                        <ShieldAlert className={styles.icon} />
                    </div>
                    <h2 className={styles.title}>Admin Portal</h2>
                    <p className={styles.subtitle}>Secure access for system administrators only</p>
                </div>

                {error && <div className={styles.error}>{error}</div>}

                <form className={styles.form} onSubmit={handleLogin}>
                    <div className={styles.fieldGroup}>
                        <div>
                            <label className={styles.label}>Email Address</label>
                            <div className={styles.inputWrap}>
                                <div className={styles.inputIconWrap}>
                                    <Mail className={styles.inputIcon} />
                                </div>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className={styles.input}
                                    placeholder="admin@sheetwa.com"
                                />
                            </div>
                        </div>

                        <div>
                            <label className={styles.label}>Password</label>
                            <div className={styles.inputWrap}>
                                <div className={styles.inputIconWrap}>
                                    <Lock className={styles.inputIcon} />
                                </div>
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className={styles.input}
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>
                    </div>

                    <button type="submit" className={styles.button}>
                        Access Dashboard
                    </button>
                </form>
            </div>
        </div>
    );
}
