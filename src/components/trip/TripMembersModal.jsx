function getInitials(name) {
    if (!name) return 'U'

    const parts = name.trim().split(' ').filter(Boolean)

    if (parts.length === 1) {
        return parts[0][0].toUpperCase()
    }

    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function TripMembersModal({
    isOpen,
    isTripAdmin,
    trip,
    members,
    memberEmail,
    memberMessage,
    onClose,
    onMemberEmailChange,
    onAddMember,
    onRemoveMember,
    onNavigateToProfile,
}) {
    if (!isOpen) return null

    return (
        <div className="modal-backdrop">
            <div className="modal-card">
                <div className="modal-header">
                    <div>
                        <h2 className="modal-title">Trip members</h2>
                    </div>
                    <button
                        type="button"
                        className="icon-btn icon-btn-md icon-btn-glass"
                        onClick={onClose}
                        aria-label="Close modal"
                    >
                        ×
                    </button>
                </div>

                {isTripAdmin ? (
                    <form className="form members-form" onSubmit={onAddMember}>
                        <div className="field">
                            <label
                                className="field-label"
                                htmlFor="member-email"
                            >
                                Add member by email
                            </label>

                            <input
                                id="member-email"
                                className="input"
                                type="email"
                                placeholder="Enter email address"
                                value={memberEmail}
                                onChange={(e) =>
                                    onMemberEmailChange(e.target.value)
                                }
                                required
                            />
                        </div>

                        <div className="page-actions page-actions-compact">
                            <button type="submit" className="btn btn-primary">
                                Add member
                            </button>
                        </div>
                    </form>
                ) : null}

                {memberMessage ? (
                    <div className="message message-error">{memberMessage}</div>
                ) : null}

                <div className="members-manage-list">
                    {members.length > 0 ? (
                        members.map((member) => {
                            const profile = member.profiles || {}
                            const displayName =
                                profile.full_name || 'Unnamed user'
                            const email = profile.email || ''
                            const avatarSource =
                                profile.full_name || profile.email || 'User'
                            const isOwner = member.user_id === trip?.created_by
                            const canRemove =
                                isTripAdmin && !isOwner

                            return (
                                <div
                                    key={member.id}
                                    className="members-manage-item"
                                >
                                    <div
                                        className="members-manage-user"
                                        onClick={() =>
                                            onNavigateToProfile(member.user_id)
                                        }
                                    >
                                        <div className="members-avatar members-avatar-large">
                                            {getInitials(avatarSource)}
                                        </div>

                                        <div>
                                            <p className="members-manage-name">
                                                {displayName}
                                            </p>

                                            <p className="members-manage-meta">
                                                {email}
                                                {email ? ' • ' : ''}
                                                {isOwner ? 'owner' : member.role}
                                            </p>
                                        </div>
                                    </div>

                                    {canRemove ? (
                                        <button
                                            type="button"
                                            className="icon-btn icon-btn-sm icon-btn-glass icon-btn-danger"
                                            onClick={() =>
                                                onRemoveMember(member)
                                            }
                                            aria-label={`Remove ${displayName}`}
                                            title="Remove member"
                                        >
                                            ×
                                        </button>
                                    ) : null}
                                </div>
                            )
                        })
                    ) : (
                        <div className="card members-empty-card">
                            No members found.
                        </div>
                    )}
                </div>

                <div className="page-actions page-actions-compact">
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={onClose}
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    )
}

export default TripMembersModal