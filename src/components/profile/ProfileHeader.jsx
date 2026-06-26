function getInitials(name) {
    if (!name) return 'U'

    const parts = name.trim().split(' ').filter(Boolean)

    if (parts.length === 1) {
        return parts[0][0].toUpperCase()
    }

    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function ProfileHeader({
    profile,
    tripsCreatedCount,
    tripsJoinedCount,
    onEdit,
    subtitle,
}) {
    return (
        <section className="profile-summary-wrap">
            <section className="profile-header">
                <div className="profile-avatar">
                    {getInitials(profile?.full_name)}
                </div>

                <div className="profile-header-info">
                    <div className="profile-header-top">
                        <h2 className="profile-name">
                            {profile?.full_name || 'User'}
                        </h2>

                        {onEdit ? (
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={onEdit}
                            >
                                Edit
                            </button>
                        ) : null}
                    </div>

                    <p className="profile-email">{subtitle || profile?.email}</p>
                </div>
            </section>

            <div className="profile-stats">
                <div className="stat-card card">
                    <span className="stat-label">Trips created</span>
                    <span className="stat-value">{tripsCreatedCount}</span>
                </div>

                <div className="stat-card card">
                    <span className="stat-label">Trips joined</span>
                    <span className="stat-value">{tripsJoinedCount}</span>
                </div>
            </div>
        </section>
    )
}

export default ProfileHeader