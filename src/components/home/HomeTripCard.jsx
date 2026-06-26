import { Pencil, Trash2 } from 'lucide-react'
import { formatDate } from '../../utils/date'
import { formatStatus } from '../../utils/formatters'

function HomeTripCard({
    trip,
    creator,
    isTripAdmin,
    isInactive,
    onOpenTrip,
    onEdit,
    onDelete,
}) {
    return (
        <div
            className={`trip-card card hover-lift ${isInactive ? 'inactive' : ''
                }`}
        >
            <div className="trip-card-top">
                <div className="trip-card-title-wrap">
                    <h4
                        className="trip-card-title card-title-text"
                        onClick={() => onOpenTrip(trip.trip_id)}
                    >
                        {trip.title}
                    </h4>

                    <p className="trip-card-meta">
                        {isTripAdmin
                            ? 'Created by you'
                            : `Created by: ${creator?.full_name ||
                            creator?.email ||
                            'Unknown user'
                            }`}
                    </p>
                </div>

                {isTripAdmin ? (
                    <div className="icon-actions">
                        <button
                            type="button"
                            className="icon-btn icon-btn-sm icon-btn-glass"
                            title="Edit trip"
                            aria-label="Edit trip"
                            onClick={(e) => {
                                e.stopPropagation()
                                onEdit(trip)
                            }}
                        >
                            <Pencil size={16} strokeWidth={2.4} />
                        </button>

                        <button
                            type="button"
                            className="icon-btn icon-btn-sm icon-btn-glass icon-btn-danger"
                            title="Delete trip"
                            aria-label="Delete trip"
                            onClick={(e) => {
                                e.stopPropagation()
                                onDelete(trip.trip_id)
                            }}
                        >
                            <Trash2 size={16} strokeWidth={2.2} />
                        </button>
                    </div>
                ) : null}
            </div>

            <div
                className="trip-card-body-clickable"
                onClick={() => onOpenTrip(trip.trip_id)}
            >
                <p>
                    <strong>Destination:</strong> {trip.destination}
                </p>

                <p>
                    <strong>Period:</strong> {formatDate(trip.start_date)} -{' '}
                    {formatDate(trip.end_date)}
                </p>

                <p>
                    <strong>Status:</strong> {formatStatus(trip.status)}
                </p>

                {trip.description ? (
                    <p className="text-card-faint">{trip.description}</p>
                ) : null}
            </div>
        </div>
    )
}

export default HomeTripCard