import Sidebar from './Sidebar'

function AppLayout({ title, subtitle, actions, children }) {
    return (
        <div className="app-shell">
            <Sidebar />

            <main className="app-content">
                {(title || subtitle || actions) && (
                    <header className="app-page-header">
                        <div className="app-page-header-row">
                            <div>
                                {title ? <h1 className="hero-title-text">{title}</h1> : null}
                                {subtitle ? (
                                    <p className="page-subtitle-text">{subtitle}</p>
                                ) : null}
                            </div>

                            {actions ? (
                                <div className="app-page-header-actions">{actions}</div>
                            ) : null}
                        </div>
                    </header>
                )}

                {children}
            </main>
        </div>
    )
}

export default AppLayout