function TripFormModal({
    isOpen,
    editingTrip,
    formData,
    onClose,
    onChange,
    onSubmit,
}) {
    if (!isOpen) return null

    return (
        <div className="modal-backdrop">
            <div className="modal-card">
                <div className="modal-header">
                    <h2 className="modal-title">
                        {editingTrip ? 'Edit trip' : 'Create a new trip'}
                    </h2>

                    <button
                        type="button"
                        className="icon-btn icon-btn-md icon-btn-glass"
                        onClick={onClose}
                        aria-label="Close modal"
                    >
                        ×
                    </button>
                </div>

                <form className="form" onSubmit={onSubmit}>
                    <div className="field">
                        <label className="field-label" htmlFor="trip-form-title">
                            Trip title
                        </label>
                        <input
                            id="trip-form-title"
                            className="input"
                            type="text"
                            name="title"
                            placeholder="Trip title"
                            value={formData.title}
                            onChange={onChange}
                            required
                        />
                    </div>

                    <div className="field">
                        <label
                            className="field-label"
                            htmlFor="trip-form-destination"
                        >
                            Destination
                        </label>
                        <input
                            id="trip-form-destination"
                            className="input"
                            type="text"
                            name="destination"
                            placeholder="Destination"
                            value={formData.destination}
                            onChange={onChange}
                            required
                        />
                    </div>

                    <div className="field">
                        <label
                            className="field-label"
                            htmlFor="trip-form-start-date"
                        >
                            Start date
                        </label>
                        <input
                            id="trip-form-start-date"
                            className="input"
                            type="date"
                            name="start_date"
                            value={formData.start_date}
                            onChange={onChange}
                            required
                        />
                    </div>

                    <div className="field">
                        <label
                            className="field-label"
                            htmlFor="trip-form-end-date"
                        >
                            End date
                        </label>
                        <input
                            id="trip-form-end-date"
                            className="input"
                            type="date"
                            name="end_date"
                            value={formData.end_date}
                            onChange={onChange}
                            required
                        />
                    </div>

                    <div className="field">
                        <label
                            className="field-label"
                            htmlFor="trip-form-description"
                        >
                            Description
                        </label>
                        <textarea
                            id="trip-form-description"
                            className="textarea"
                            name="description"
                            placeholder="Description"
                            value={formData.description}
                            onChange={onChange}
                        />
                    </div>

                    <div className="field">
                        <label className="field-label" htmlFor="trip-form-status">
                            Status
                        </label>
                        <select
                            id="trip-form-status"
                            className="input"
                            name="status"
                            value={formData.status}
                            onChange={onChange}
                        >
                            <option value="planned">Planned</option>
                            <option value="ongoing">Ongoing</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                            <option value="delayed">Delayed</option>
                        </select>
                    </div>

                    <div className="page-actions page-actions-compact">
                        <button type="submit" className="btn btn-primary">
                            {editingTrip ? 'Save changes' : 'Save trip'}
                        </button>

                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default TripFormModal