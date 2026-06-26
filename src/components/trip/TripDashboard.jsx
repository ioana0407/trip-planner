import TripExpensesWidget from '../expenses/TripExpensesWidget'
import ActivityDashboardWidget from '../activities/ActivityDashboardWidget'
import DocumentDashboardWidget from '../documents/DocumentDashboardWidget'
import PhotoDashboardWidget from '../photos/PhotoDashboardWidget'

function TripDashboard({
    trip,
    expenses,
    settlements,
    activities,
    documents,
    photos,
    currentUserId,
}) {
    if (!trip) return null

    return (
        <section className="trip-section">
            <div className="trip-dashboard-header">
                <span className="section-title-text">Trip dashboard</span>
            </div>

            <div className="trip-grid trip-grid-featured">
                <TripExpensesWidget
                    trip={trip}
                    expenses={expenses}
                    settlements={settlements}
                    currentUserId={currentUserId}
                />

                <ActivityDashboardWidget
                    trip={trip}
                    activities={activities}
                    currentUserId={currentUserId}
                />

                <DocumentDashboardWidget
                    trip={trip}
                    documents={documents}
                    currentUserId={currentUserId}
                />

                <PhotoDashboardWidget
                    trip={trip}
                    photos={photos}
                    currentUserId={currentUserId}
                />
            </div>
        </section>
    )
}

export default TripDashboard