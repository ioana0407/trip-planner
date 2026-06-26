import { Pencil } from 'lucide-react'
import { formatDate } from '../../utils/date'

function TripHero({ trip, isTripAdmin, onEdit }) {
    return (
        <section className="trip-hero">
            <div className="trip-hero-top">
                <div>
                    <h1 className="hero-title-text trip-hero-heading">{trip.title}</h1>

                    <p className="hero-subtitle-text trip-hero-copy">
                        {trip.destination} • {formatDate(trip.start_date)} - {formatDate(trip.end_date)}
                    </p>
                </div>

                {isTripAdmin ? (
                    <button
                        type="button"
                        className="icon-btn icon-btn-md icon-btn-glass"
                        onClick={onEdit}
                        aria-label="Edit trip"
                    >
                        <Pencil size={16} strokeWidth={2.3} />
                    </button>
                ) : null}
            </div>
        </section>
    )
}

export default TripHero