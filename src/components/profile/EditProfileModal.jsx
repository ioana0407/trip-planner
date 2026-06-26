function EditProfileModal({ isOpen, editName, onClose, onChange, onSubmit }) {
    if (!isOpen) return null

    return (
        <div className="modal-backdrop">
            <div className="modal-card">
                <div className="modal-header">
                    <h2 className="modal-title">Edit profile</h2>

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
                        <label className="field-label" htmlFor="edit-profile-name">
                            Full name
                        </label>

                        <input
                            id="edit-profile-name"
                            className="input"
                            type="text"
                            placeholder="Full name"
                            value={editName}
                            onChange={(e) => onChange(e.target.value)}
                            required
                        />
                    </div>

                    <div className="page-actions page-actions-compact">
                        <button type="submit" className="btn btn-primary">
                            Save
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

export default EditProfileModal