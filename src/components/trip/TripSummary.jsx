import { Plus } from 'lucide-react'
import { formatStatus } from '../../utils/formatters'

function getInitials(name) {
    if (!name) return 'U'

    const parts = name.trim().split(' ').filter(Boolean)

    if (parts.length === 1) {
        return parts[0][0].toUpperCase()
    }

    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function TripSummary({ trip, members, isTripAdmin, onOpenMembersModal }) {
    return (
        <div className="trip-summary surface-soft">
            <div className="trip-summary-block">
                <span className="trip-summary-label">Description</span>
                <span className="trip-summary-value">
                    {trip.description || 'No description yet.'}
                </span>
            </div>

            <div
                className="trip-summary-block trip-members-summary trip-members-clickable"
                onClick={onOpenMembersModal}
            >
                {isTripAdmin ? (
                    <button
                        type="button"
                        className="icon-btn icon-btn-md icon-btn-glass trip-summary-add-btn"
                        title="Manage members"
                        aria-label="Manage members"
                        onClick={(e) => {
                            e.stopPropagation()
                            onOpenMembersModal()
                        }}
                    >
                        <Plus size={18} strokeWidth={2.8} />
                    </button>
                ) : null}

                <span className="trip-summary-label">Members</span>
                <span className="trip-summary-value">
                    {members.length} {members.length === 1 ? 'member' : 'members'}
                </span>

                {members.length > 0 ? (
                    <div className="members-tooltip">
                        {members.map((member) => {
                            const displayName =
                                member.profiles?.full_name || 'Unnamed user'
                            const avatarSource =
                                member.profiles?.full_name || member.profiles?.email

                            return (
                                <div
                                    key={member.id}
                                    className="members-tooltip-item members-tooltip-user"
                                >
                                    <div className="members-avatar">
                                        {getInitials(avatarSource)}
                                    </div>

                                    <div className="members-tooltip-text">
                                        <strong>{displayName}</strong>
                                        <span className="muted">
                                            {' '}
                                            — {member.role}
                                        </span>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                ) : null}
            </div>

            <div className="trip-summary-block">
                <span className="trip-summary-label">Status</span>
                <span className="trip-summary-value">
                    {formatStatus(trip.status)}
                </span>
            </div>
        </div>
    )
}

export default TripSummary