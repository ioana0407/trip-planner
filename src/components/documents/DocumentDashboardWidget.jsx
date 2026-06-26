import { Link } from 'react-router-dom'

function DocumentDashboardWidget({ trip, documents = [], currentUserId }) {
    const assignedToMe = documents.filter(
        (document) => document.assigned_to === currentUserId
    ).length

    const latestDocuments = documents.slice(0, 2)

    return (
        <Link
            to={`/trip/${trip.trip_id}/documents`}
            className="trip-card trip-dashboard-card card hover-lift dashboard-widget-rich"
        >
            <div className="trip-dashboard-card-header">
                <h4 className="card-title-text">Documents</h4>
            </div>

            {latestDocuments.length > 0 ? (
                <div className="document-widget-list">
                    {latestDocuments.map((document) => (
                        <div
                            key={document.document_id}
                            className="document-widget-item"
                        >
                            <strong>{document.title}</strong>
                            <span>
                                {formatCategory(document.category)}
                                {' · '}
                                {document.assigned_to === currentUserId
                                    ? 'For you'
                                    : document.assigned_to
                                        ? 'Assigned'
                                        : 'Shared'}
                            </span>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="dashboard-empty-preview">
                    Bookings, tickets and files
                </div>
            )}

            <div className="dashboard-widget-footer-row">
                <span>{documents.length} files</span>
                <strong>{assignedToMe} for you</strong>
            </div>
        </Link>
    )
}

function formatCategory(category) {
    const labels = {
        booking: 'Booking',
        ticket: 'Ticket',
        id: 'ID',
        transport: 'Transport',
        other: 'Other',
    }

    return labels[category] || 'Other'
}

export default DocumentDashboardWidget