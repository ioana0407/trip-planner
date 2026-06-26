function EditTripModal({
    isOpen,
    editFormData,
    onClose,
    onChange,
    onSubmit,
}) {
    if (!isOpen) return null

    return (
        <div className="modal-backdrop">
            <div className="modal-card">
                <div className="modal-header">
                    <h2 className="modal-title">Edit trip</h2>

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
                        <label className="field-label" htmlFor="edit-trip-title">
                            Trip title
                        </label>
                        <input
                            id="edit-trip-title"
                            className="input"
                            type="text"
                            name="title"
                            placeholder="Trip title"
                            value={editFormData.title}
                            onChange={onChange}
                            required
                        />
                    </div>

                    <div className="field">
                        <label className="field-label" htmlFor="edit-trip-destination">
                            Destination
                        </label>
                        <input
                            id="edit-trip-destination"
                            className="input"
                            type="text"
                            name="destination"
                            placeholder="Destination"
                            value={editFormData.destination}
                            onChange={onChange}
                            required
                        />
                    </div>

                    <div className="field">
                        <label className="field-label" htmlFor="edit-trip-start-date">
                            Start date
                        </label>
                        <input
                            id="edit-trip-start-date"
                            className="input"
                            type="date"
                            name="start_date"
                            value={editFormData.start_date}
                            onChange={onChange}
                            required
                        />
                    </div>

                    <div className="field">
                        <label className="field-label" htmlFor="edit-trip-end-date">
                            End date
                        </label>
                        <input
                            id="edit-trip-end-date"
                            className="input"
                            type="date"
                            name="end_date"
                            value={editFormData.end_date}
                            onChange={onChange}
                            required
                        />
                    </div>

                    <div className="field">
                        <label className="field-label" htmlFor="edit-trip-description">
                            Description
                        </label>
                        <textarea
                            id="edit-trip-description"
                            className="textarea"
                            name="description"
                            placeholder="Description"
                            value={editFormData.description}
                            onChange={onChange}
                        />
                    </div>

                    <div className="field">
                        <label className="field-label" htmlFor="edit-trip-status">
                            Status
                        </label>
                        <select
                            id="edit-trip-status"
                            className="input"
                            name="status"
                            value={editFormData.status}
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
                            Save changes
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

export default EditTripModal