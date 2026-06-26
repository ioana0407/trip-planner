import { useEffect, useState } from 'react'
import {
    updateTripDocument,
    uploadTripDocument,
} from '../../services/documentService'

const INITIAL_FORM = {
    title: '',
    category: 'other',
    notes: '',
    assignedTo: '',
}

function DocumentFormModal({
    isOpen,
    onClose,
    tripId,
    currentUserId,
    members,
    document,
    onSaved,
}) {
    const [form, setForm] = useState(INITIAL_FORM)
    const [file, setFile] = useState(null)
    const [loading, setLoading] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')

    const isEditMode = !!document

    useEffect(() => {
        if (!isOpen) return

        if (document) {
            setForm({
                title: document.title || '',
                category: document.category || 'other',
                notes: document.notes || '',
                assignedTo: document.assigned_to || '',
            })
        } else {
            setForm(INITIAL_FORM)
            setFile(null)
        }

        setErrorMessage('')
    }, [isOpen, document])

    if (!isOpen) return null

    const handleChange = (event) => {
        const { name, value } = event.target

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        setErrorMessage('')

        try {
            setLoading(true)

            const savedDocument = isEditMode
                ? await updateTripDocument(document.document_id, form)
                : await uploadTripDocument({
                    tripId,
                    uploadedBy: currentUserId,
                    title: form.title,
                    category: form.category,
                    notes: form.notes,
                    assignedTo: form.assignedTo || null,
                    file,
                })

            onSaved(savedDocument)
            onClose()
        } catch (error) {
            console.log(error)
            setErrorMessage(error.message || 'Could not save document.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="modal-backdrop">
            <div className="modal-card">
                <div className="modal-header">
                    <div>
                        <h2 className="modal-title">
                            {isEditMode ? 'Edit document' : 'Upload document'}
                        </h2>
                        <p className="page-subtitle-text">
                            {isEditMode
                                ? 'Update document details.'
                                : 'Add bookings, tickets, IDs or transport files to this trip.'}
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

                {errorMessage ? (
                    <p className="message message-error">{errorMessage}</p>
                ) : null}

                <form className="form" onSubmit={handleSubmit}>
                    <label className="field">
                        <span className="field-label">Title</span>
                        <input
                            className="input"
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            placeholder="Flight ticket, hotel booking..."
                            required
                        />
                    </label>

                    <div className="documents-form-grid">
                        <label className="field">
                            <span className="field-label">Category</span>
                            <select
                                className="input"
                                name="category"
                                value={form.category}
                                onChange={handleChange}
                            >
                                <option value="booking">Booking</option>
                                <option value="ticket">Ticket</option>
                                <option value="id">ID</option>
                                <option value="transport">Transport</option>
                                <option value="other">Other</option>
                            </select>
                        </label>

                        <label className="field">
                            <span className="field-label">Assigned to</span>
                            <select
                                className="input"
                                name="assignedTo"
                                value={form.assignedTo}
                                onChange={handleChange}
                            >
                                <option value="">Shared with trip</option>
                                {members.map((member) => {
                                    const profile = member.profile || member.profiles

                                    return (
                                        <option key={member.user_id} value={member.user_id}>
                                            {profile?.full_name || profile?.email || 'Member'}
                                        </option>
                                    )
                                })}
                            </select>
                        </label>
                    </div>

                    <label className="field">
                        <span className="field-label">Notes</span>
                        <textarea
                            className="textarea"
                            name="notes"
                            value={form.notes}
                            onChange={handleChange}
                            placeholder="Optional notes"
                        />
                    </label>

                    {!isEditMode ? (
                        <label className="field">
                            <span className="field-label">File</span>
                            <input
                                className="input"
                                type="file"
                                onChange={(event) =>
                                    setFile(event.target.files?.[0] || null)
                                }
                                required
                            />
                        </label>
                    ) : null}

                    <div className="documents-modal-actions">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading}
                        >
                            {loading
                                ? 'Saving...'
                                : isEditMode
                                    ? 'Save changes'
                                    : 'Upload document'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default DocumentFormModal