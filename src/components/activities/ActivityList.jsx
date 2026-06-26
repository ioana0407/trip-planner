function ActivityList({
    activities,
    members,
    currentUserId,
    isAdmin,
    onJoin,
    onLeave,
    onEdit,
    onDelete,
}) {
    const groupedActivities = groupActivitiesByDate(activities)

    if (!activities.length) {
        return (
            <div className="card activities-empty-card">
                <h3 className="card-title-text">No activities yet</h3>
                <p className="text-card-soft">
                    Start planning the trip schedule by adding the first activity.
                </p>
            </div>
        )
    }

    return (
        <div className="planner">
            {groupedActivities.map((group) => (
                <section key={group.date} className="planner-day">
                    <aside className="planner-date-card">
                        <span>{formatWeekday(group.date)}</span>
                        <strong>{formatDayNumber(group.date)}</strong>
                        <span>{formatMonth(group.date)}</span>
                    </aside>

                    <div className="planner-day-panel">
                        <div className="planner-day-top">
                            <p className="page-subtitle-text">
                                {group.items.length} planned item
                                {group.items.length === 1 ? '' : 's'}
                            </p>

                            {isToday(group.date) ? (
                                <span className="activity-badge status-confirmed">
                                    Today
                                </span>
                            ) : null}
                        </div>

                        <div className="planner-items">
                            {group.items.map((activity) => {
                                const isOptional = activity.activity_type === 'optional'
                                const isJoined = activity.participants.some(
                                    (participant) => participant.user_id === currentUserId
                                )

                                return (
                                    <article
                                        key={activity.activity_id}
                                        className="planner-row"
                                    >
                                        <div className="planner-time">
                                            <strong>{formatTime(activity.start_time)}</strong>
                                            {activity.end_time ? (
                                                <span>{formatTime(activity.end_time)}</span>
                                            ) : null}
                                        </div>

                                        <div className="planner-dot" />

                                        <div className="planner-info">
                                            <div className="planner-row-header">
                                                <div>
                                                    <h4 className="card-title-text">
                                                        {activity.title}
                                                    </h4>

                                                    {activity.location_name ? (
                                                        <p className="text-card-soft activities-location">
                                                            {activity.location_name}
                                                        </p>
                                                    ) : null}
                                                </div>

                                                <div className="activities-badges">
                                                    <span className={`activity-badge status-${activity.status}`}>
                                                        {formatLabel(activity.status)}
                                                    </span>
                                                    <span className="activity-badge">
                                                        {activity.activity_type === 'group'
                                                            ? 'Group'
                                                            : 'Optional'}
                                                    </span>
                                                </div>
                                            </div>

                                            {activity.description ? (
                                                <p className="text-card-soft activities-description">
                                                    {activity.description}
                                                </p>
                                            ) : null}

                                            <div className="activities-meta">
                                                <span>
                                                    {activity.activity_type === 'group'
                                                        ? `Everyone · ${members.length} members`
                                                        : `${activity.participants.length} going`}
                                                </span>
                                            </div>

                                            <div className="activities-actions">
                                                {isOptional ? (
                                                    isJoined ? (
                                                        <button
                                                            type="button"
                                                            className="btn btn-secondary"
                                                            onClick={() => onLeave(activity)}
                                                        >
                                                            Leave
                                                        </button>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            className="btn btn-primary"
                                                            onClick={() => onJoin(activity)}
                                                        >
                                                            Join
                                                        </button>
                                                    )
                                                ) : null}

                                                {isAdmin ? (
                                                    <>
                                                        <button
                                                            type="button"
                                                            className="btn btn-secondary"
                                                            onClick={() => onEdit(activity)}
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="btn btn-secondary activities-danger-btn"
                                                            onClick={() => onDelete(activity)}
                                                        >
                                                            Delete
                                                        </button>
                                                    </>
                                                ) : null}
                                            </div>
                                        </div>
                                    </article>
                                )
                            })}
                        </div>
                    </div>
                </section>
            ))}
        </div>
    )
}

function groupActivitiesByDate(activities) {
    const groupsMap = new Map()

    activities.forEach((activity) => {
        if (!groupsMap.has(activity.activity_date)) {
            groupsMap.set(activity.activity_date, [])
        }

        groupsMap.get(activity.activity_date).push(activity)
    })

    return Array.from(groupsMap.entries()).map(([date, items]) => ({
        date,
        items,
    }))
}

function toLocalDate(date) {
    return new Date(`${date}T00:00:00`)
}

function formatWeekday(date) {
    return new Intl.DateTimeFormat('en', { weekday: 'short' }).format(toLocalDate(date))
}

function formatDayNumber(date) {
    return new Intl.DateTimeFormat('en', { day: '2-digit' }).format(toLocalDate(date))
}

function formatMonth(date) {
    return new Intl.DateTimeFormat('en', { month: 'short' }).format(toLocalDate(date))
}

function isToday(date) {
    return date === new Date().toISOString().slice(0, 10)
}

function formatTime(time) {
    if (!time) return ''
    return String(time).slice(0, 5)
}

function formatLabel(value) {
    return value.charAt(0).toUpperCase() + value.slice(1)
}

export default ActivityList