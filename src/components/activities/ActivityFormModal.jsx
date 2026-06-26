import { useEffect, useState } from 'react'

function ActivityFormModal({
    isOpen,
    initialValues,
    activity,
    onClose,
    onSubmit,
}) {
    const [formData, setFormData] = useState(initialValues)

    useEffect(() => {
        setFormData(initialValues)
    }, [initialValues, isOpen])

    if (!isOpen) return null

    const handleChange = (event) => {
        const { name, value } = event.target

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleSubmit = (event) => {
        event.preventDefault()
        onSubmit(formData)
    }

    return (
        <div className="modal-backdrop">
            <div className="modal-card">
                <div className="modal-header">
                    <div>
                        <h2 className="modal-title">
                            {activity ? 'Edit activity' : 'Add activity'}
                        </h2>
                        <p className="page-subtitle-text">
                            Add the details for this trip activity.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="icon-btn icon-btn-sm icon-btn-glass"
                        onClick={onClose}
                    >
                        ×
                    </button>
                </div>

                <form className="form" onSubmit={handleSubmit}>
                    <label className="field">
                        <span className="field-label">Title</span>
                        <input
                            className="input"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="Museum visit, dinner, boat tour..."
                            required
                        />
                    </label>

                    <label className="field">
                        <span className="field-label">Description</span>
                        <textarea
                            className="textarea"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Add useful details for the group."
                        />
                    </label>

                    <div className="activities-form-grid">
                        <label className="field">
                            <span className="field-label">Date</span>
                            <input
                                className="input"
                                type="date"
                                name="activity_date"
                                value={formData.activity_date}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label className="field">
                            <span className="field-label">Start time</span>
                            <input
                                className="input"
                                type="time"
                                name="start_time"
                                value={formData.start_time}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label className="field">
                            <span className="field-label">End time</span>
                            <input
                                className="input"
                                type="time"
                                name="end_time"
                                value={formData.end_time}
                                onChange={handleChange}
                            />
                        </label>
                    </div>

                    <label className="field">
                        <span className="field-label">Location</span>
                        <input
                            className="input"
                            name="location_name"
                            value={formData.location_name}
                            onChange={handleChange}
                            placeholder="Address or place name"
                        />
                    </label>

                    <div className="activities-form-grid">
                        <label className="field">
                            <span className="field-label">Status</span>
                            <select
                                className="input"
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                            >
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
                                name="activity_type"
                                value={formData.activity_type}
                                onChange={handleChange}
                            >
                                <option value="optional">Optional</option>
                                <option value="group">Group</option>
                            </select>
                        </label>
                    </div>

                    <div className="activities-modal-actions">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button type="submit" className="btn btn-primary">
                            {activity ? 'Save changes' : 'Create activity'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default ActivityFormModal