function ActivityFilters({
    filters,
    isOpen,
    onToggle,
    onChange,
    onReset,
}) {
    return (
        <div className="card activity-filters-card">
            <button
                type="button"
                className="activity-filters-toggle"
                onClick={onToggle}
            >
                <span className="section-title-text">Filters</span>
                <span>{isOpen ? '⌃' : '⌄'}</span>
            </button>

            {isOpen ? (
                <>
                    <div className="section-divider" />

                    <div className="activity-filters-grid">
                        <label className="field">
                            <span className="field-label">Search</span>
                            <input
                                className="input"
                                name="search"
                                value={filters.search}
                                onChange={onChange}
                                placeholder="Search by title or location..."
                            />
                        </label>

                        <label className="field">
                            <span className="field-label">Status</span>
                            <select
                                className="input"
                                name="status"
                                value={filters.status}
                                onChange={onChange}
                            >
                                <option value="all">All statuses</option>
                                <option value="planned">Planned</option>
                                <option value="confirmed">Confirmed</option>
                                <option value="done">Done</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </label>

                        <label className="field">
                            <span className="field-label">Type</span>
                            <select
                                className="input"
                                name="type"
                                value={filters.type}
                                onChange={onChange}
                            >
                                <option value="all">All types</option>
                                <option value="group">Group</option>
                                <option value="optional">Optional</option>
                            </select>
                        </label>
                    </div>

                    <div className="activity-filters-actions">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={onReset}
                        >
                            Reset
                        </button>
                    </div>
                </>
            ) : null}
        </div>
    )
}

export default ActivityFilters