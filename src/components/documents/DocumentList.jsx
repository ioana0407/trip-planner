function DocumentList({
    documents,
    currentUserId,
    isAdmin = false,
    onEdit,
    onDelete,
    hideManageActions = false,
}) {
    if (!documents.length) {
        return <p className="muted">No documents yet.</p>
    }

    return (
        <div className="doc-list">
            {documents.map((doc) => {
                const isAssignedToMe = doc.assigned_to === currentUserId
                const isShared = !doc.assigned_to
                const canManage =
                    !hideManageActions && (isAdmin || doc.uploaded_by === currentUserId)
                return (
                    <div
                        key={doc.document_id}
                        className={`doc-card ${isAssignedToMe ? 'highlight' : ''}`}
                    >
                        <div className="doc-header">
                            <div>
                                <h3 className="card-title-text">{doc.title}</h3>

                                <p className="doc-meta">
                                    {formatCategory(doc.category)}
                                    {' · '}
                                    uploaded by {doc.uploader?.full_name || 'user'}
                                </p>

                                {doc.trip?.title ? (
                                    <p className="doc-meta">
                                        Trip: {doc.trip.title}
                                    </p>
                                ) : null}

                                <p className="doc-meta">
                                    {isShared
                                        ? 'Shared with trip'
                                        : isAssignedToMe
                                            ? 'Assigned to you'
                                            : `Assigned to ${doc.assignedProfile?.full_name || 'member'}`}
                                </p>
                            </div>
                        </div>

                        {doc.notes ? (
                            <p className="doc-notes">{doc.notes}</p>
                        ) : null}

                        <div className="doc-actions">
                            <div className="doc-actions-left">
                                <a
                                    className="btn btn-primary doc-action-btn"
                                    href={doc.file_url}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    Open
                                </a>

                                {canManage ? (
                                    <>
                                        <button
                                            type="button"
                                            className="btn btn-secondary doc-action-btn"
                                            onClick={() => onEdit(doc)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            type="button"
                                            className="btn btn-secondary doc-action-btn documents-danger-btn"
                                            onClick={() => onDelete(doc)}
                                        >
                                            Delete
                                        </button>
                                    </>
                                ) : null}
                            </div>

                            {isAssignedToMe ? (
                                <span className="doc-your-badge">Your document</span>
                            ) : null}
                        </div>
                    </div>
                )
            })}
        </div>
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

export default DocumentList