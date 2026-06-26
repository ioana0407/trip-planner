import { ChevronDown, ChevronUp } from 'lucide-react'

function ExpenseFilters({
    filters,
    categories,
    payers,
    trips = [],
    showTripFilter = false,
    isOpen,
    onToggle,
    onChange,
    onReset,
}) {

    return (
        <div className="expense-filters-bar card">
            <button
                type="button"
                className="expense-filters-trigger"
                onClick={onToggle}
            >
                <div className="expense-filters-trigger-left">
                    <span className="section-title-text">Filters</span>
                </div>

                <div className="expense-filters-trigger-right">
                    {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </div>
            </button>

            {isOpen ? (
                <div className="expense-filters-panel">
                    <div className="expense-filters-grid compact">
                        <div className="field">
                            <label className="field-label" htmlFor="expense-search">
                                Search
                            </label>
                            <input
                                id="expense-search"
                                className="input"
                                type="text"
                                name="search"
                                placeholder="Search by title..."
                                value={filters.search}
                                onChange={onChange}
                            />
                        </div>

                        <div className="field">
                            <label className="field-label" htmlFor="expense-category-filter">
                                Category
                            </label>
                            <select
                                id="expense-category-filter"
                                className="input"
                                name="category"
                                value={filters.category}
                                onChange={onChange}
                            >
                                <option value="">All categories</option>
                                {categories.map((category) => (
                                    <option key={category.category_id} value={category.category_id}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="field">
                            <label className="field-label" htmlFor="expense-payer-filter">
                                Paid by
                            </label>
                            <select
                                id="expense-payer-filter"
                                className="input"
                                name="payer"
                                value={filters.payer}
                                onChange={onChange}
                            >
                                <option value="">All members</option>
                                {payers.map((payer) => (
                                    <option key={payer.id} value={payer.id}>
                                        {payer.full_name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="field">
                            <label className="field-label" htmlFor="expense-type-filter">
                                Expense type
                            </label>
                            <select
                                id="expense-type-filter"
                                className="input"
                                name="expense_kind"
                                value={filters.expense_kind}
                                onChange={onChange}
                            >
                                <option value="">All types</option>
                                <option value="group">Group</option>
                                <option value="individual">Individual</option>
                            </select>
                        </div>

                        {showTripFilter ? (
                            <div className="field">
                                <label className="field-label" htmlFor="expense-trip-filter">
                                    Trip
                                </label>
                                <select
                                    id="expense-trip-filter"
                                    className="input"
                                    name="trip_id"
                                    value={filters.trip_id}
                                    onChange={onChange}
                                >
                                    <option value="">All trips</option>
                                    {trips.map((trip) => (
                                        <option key={trip.trip_id} value={trip.trip_id}>
                                            {trip.title}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        ) : null}

                        <div className="field">
                            <label className="field-label" htmlFor="expense-sort-filter">
                                Sort by
                            </label>
                            <select
                                id="expense-sort-filter"
                                className="input"
                                name="sort"
                                value={filters.sort}
                                onChange={onChange}
                            >
                                <option value="newest">Newest first</option>
                                <option value="oldest">Oldest first</option>
                                <option value="highest">Highest amount</option>
                                <option value="lowest">Lowest amount</option>
                                <option value="title_asc">Title A-Z</option>
                                <option value="title_desc">Title Z-A</option>
                            </select>
                        </div>
                    </div>

                    <div className="expense-filters-actions">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={onReset}
                        >
                            Reset
                        </button>
                    </div>
                </div>
            ) : null}
        </div>
    )
}

export default ExpenseFilters