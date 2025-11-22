import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, requiredRole }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh'
            }}>
                <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                    <div style={{
                        width: '50px',
                        height: '50px',
                        border: '4px solid var(--primary-500)',
                        borderTopColor: 'transparent',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite',
                        margin: '0 auto 1rem'
                    }}></div>
                    <p style={{ color: 'var(--text-secondary)' }}>Loading...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (requiredRole && !requiredRole.includes(user.role)) {
        return (
            <div className="container" style={{ paddingTop: '4rem' }}>
                <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                    <h2 style={{ color: 'var(--danger-400)', marginBottom: '1rem' }}>Access Denied</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        You don't have permission to access this page.
                    </p>
                    <p style={{ color: 'var(--text-tertiary)', marginTop: '0.5rem' }}>
                        Required role: {requiredRole.join(' or ')}
                    </p>
                </div>
            </div>
        );
    }

    return children;
};

export default ProtectedRoute;
