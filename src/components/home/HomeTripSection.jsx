import { ChevronRight } from 'lucide-react'
import HomeTripCard from './HomeTripCard'

function HomeTripSection({
    title,
    trips,
    creatorMap,
    currentUserId,
    isOpen,
    emptyMessage,
    onToggle,
    onOpenTrip,
    onEditTrip,
    onDeleteTrip,
}) {
    return (
        <div className="trip-section">
            <button
                type="button"
                className="trip-section-toggle"
                onClick={onToggle}
            >
                <div className="trip-section-toggle-left">
                    <span className="section-title-text">{title}</span>
                    <span className="count-pill">{trips.length}</span>
                </div>

                <ChevronRight
                    size={18}
                    className={`trip-section-chevron ${isOpen ? 'open' : ''}`}
                />
            </button>

            {isOpen ? (
                trips.length > 0 ? (
                    <div className="trip-grid">
                        {trips.map((trip) => {
                            const isTripAdmin = currentUserId === trip.created_by
                            const creator = creatorMap[trip.created_by]
                            const isInactive = ['completed', 'cancelled'].includes(
                                trip.status
                            )

                            return (
                                <HomeTripCard
                                    key={trip.trip_id}
                                    trip={trip}
                                    creator={creator}
                                    isTripAdmin={isTripAdmin}
                                    isInactive={isInactive}
                                    onOpenTrip={onOpenTrip}
                                    onEdit={onEditTrip}
                                    onDelete={onDeleteTrip}
                                />
                            )
                        })}
                    </div>
                ) : (
                    <div className="card home-empty-card">
                        {emptyMessage}
                    </div>
                )
            ) : null}
        </div>
    )
}

export default HomeTripSection