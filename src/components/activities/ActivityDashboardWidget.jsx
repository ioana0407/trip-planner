import { Link } from 'react-router-dom'
import { getActivityDashboardSummary } from '../../services/activityService'

function ActivityDashboardWidget({ trip, activities = [], currentUserId }) {
    const { nextActivity, previewActivities, plannedForUserCount } =
        getActivityDashboardSummary(activities, currentUserId)

    return (
        <Link
            to={`/trip/${trip.trip_id}/activities`}
            className="trip-card trip-dashboard-card card hover-lift dashboard-widget-rich"
        >
            <div className="trip-dashboard-card-header">
                <h4 className="card-title-text">Activities</h4>
            </div>

            {nextActivity ? (
                <>
                    <div className="activity-widget-feature">
                        <span>Next up</span>
                        <strong>{nextActivity.title}</strong>
                        <p>
                            {formatDateHint(nextActivity.activity_date)} ·{' '}
                            {formatTime(nextActivity.start_time)}
                        </p>
                    </div>

                    {previewActivities.length > 0 ? (
                        <div className="activity-widget-mini-list">
                            {previewActivities.map((activity) => (
                                <div
                                    key={activity.activity_id}
                                    className="activity-widget-mini-item"
                                >
                                    <span>{formatTime(activity.start_time)}</span>
                                    <p>{activity.title}</p>
                                </div>
                            ))}
                        </div>
                    ) : null}
                </>
            ) : (
                <div className="dashboard-empty-preview">
                    No upcoming activities
                </div>
            )}

            <div className="dashboard-widget-footer-row">
                <span>Coming up</span>
                <strong>
                    {plannedForUserCount} activit
                    {plannedForUserCount === 1 ? 'y' : 'ies'}
                </strong>
            </div>
        </Link>
    )
}

function formatTime(time) {
    if (!time) return ''
    return String(time).slice(0, 5)
}

function formatDateHint(date) {
    const today = new Date().toISOString().slice(0, 10)

    const tomorrowDate = new Date()
    tomorrowDate.setDate(tomorrowDate.getDate() + 1)
    const tomorrow = tomorrowDate.toISOString().slice(0, 10)

    if (date === today) return 'Today'
    if (date === tomorrow) return 'Tomorrow'

    return new Intl.DateTimeFormat('en', {
        day: 'numeric',
        month: 'short',
    }).format(new Date(`${date}T00:00:00`))
}

export default ActivityDashboardWidget