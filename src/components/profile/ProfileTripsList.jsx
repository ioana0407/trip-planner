import { formatDate } from '../../utils/date'
import { formatStatus } from '../../utils/formatters'

function ProfileTripsList({
    trips,
    creatorMap = {},
    currentUserId,
    title = 'Your trips',
    onTripClick,
    showCreator = true,
}) {
    return (
        <section className="page-section">
            <div className="profile-section-header">
                <span className="section-title-text">{title}</span>
                <span className="count-pill">{trips.length}</span>
            </div>

            <div className="profile-divider" />

            {trips.length > 0 ? (
                <div className="profile-simple-list">
                    {trips.map((trip) => {
                        const isInactive = ['completed', 'cancelled'].includes(trip.status)
                        const creator = creatorMap[trip.created_by]
                        const createdByYou = trip.created_by === currentUserId

                        return (
                            <div
                                key={trip.trip_id}
                                className={`profile-trip-row profile-trip-clickable ${isInactive ? 'inactive-row' : ''}`}
                                onClick={() => onTripClick(trip.trip_id)}
                            >
                                <h3 className="profile-trip-title">{trip.title}</h3>

                                <p className="profile-trip-meta">
                                    {trip.destination} • {formatDate(trip.start_date)} -{' '}
                                    {formatDate(trip.end_date)} • {formatStatus(trip.status)}
                                </p>

                                {showCreator ? (
                                    <p className="profile-trip-created-by">
                                        {createdByYou
                                            ? 'Created by you'
                                            : `Created by: ${creator?.full_name || creator?.email || 'Unknown user'}`}
                                    </p>
                                ) : null}
                            </div>
                        )
                    })}
                </div>
            ) : (
                <div className="card profile-empty-card">
                    No trips found.
                </div>
            )}
        </section>
    )
}

export default ProfileTripsList