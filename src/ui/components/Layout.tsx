import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Layout.css';

interface LayoutProps {
    children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
    const location = useLocation();
    const isHome = location.pathname === '/';

    return (
        <div className="layout">
            <header className="header">
                <div className="header-content">
                    <Link to="/" className="logo">
                        <span className="logo-icon">📚</span>
                        <span className="logo-text">Study Cards</span>
                    </Link>

                    {isHome && (
                        <Link to="/create" className="btn btn-primary">
                            <span>+</span>
                            <span>New Study</span>
                        </Link>
                    )}
                </div>
            </header>

            <main className="main">
                <div className="container">{children}</div>
            </main>
        </div>
    );
}
