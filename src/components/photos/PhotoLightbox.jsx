import { useEffect, useState } from 'react'

function PhotoLightbox({
    photo,
    canManage,
    isSaved,
    onClose,
    onPrevious,
    onNext,
    onDelete,
    onUpdateCaption,
    onToggleSaved,
}) {
    const [isEditing, setIsEditing] = useState(false)
    const [caption, setCaption] = useState('')

    useEffect(() => {
        setCaption(photo?.caption || '')
        setIsEditing(false)
    }, [photo])

    if (!photo) return null

    const handleSaveCaption = () => {
        onUpdateCaption(photo, caption)
        setIsEditing(false)
    }

    return (
        <div className="photo-lightbox-backdrop">
            <div className="photo-lightbox">
                <button
                    type="button"
                    className="icon-btn icon-btn-md icon-btn-glass photo-lightbox-close"
                    onClick={onClose}
                >
                    ×
                </button>

                <button
                    type="button"
                    className="photo-lightbox-arrow photo-lightbox-arrow-left"
                    onClick={onPrevious}
                >
                    ‹
                </button>

                <img
                    className="photo-lightbox-image"
                    src={photo.image_url}
                    alt={photo.caption || 'Trip photo'}
                />

                <button
                    type="button"
                    className="photo-lightbox-arrow photo-lightbox-arrow-right"
                    onClick={onNext}
                >
                    ›
                </button>

                <div className="photo-lightbox-info">
                    <div className="photo-lightbox-text">
                        {isEditing ? (
                            <div className="photo-caption-edit">
                                <input
                                    className="input"
                                    value={caption}
                                    onChange={(event) =>
                                        setCaption(event.target.value)
                                    }
                                    placeholder="Add a caption..."
                                />

                                <div className="photo-caption-actions">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => {
                                            setCaption(photo.caption || '')
                                            setIsEditing(false)
                                        }}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="button"
                                        className="btn btn-primary"
                                        onClick={handleSaveCaption}
                                    >
                                        Save
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <h3 className="card-title-text">
                                    {photo.caption || 'Trip photo'}
                                </h3>
                                <p className="text-card-soft">
                                    {photo.trip?.title ? `${photo.trip.title} · ` : ''}
                                    Uploaded by {photo.uploader?.full_name || 'user'} ·{' '}
                                    {formatDate(photo.created_at)}
                                </p>
                            </>
                        )}
                    </div>

                    {!isEditing && (
                        <div className="photo-lightbox-actions">
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => onToggleSaved(photo)}
                            >
                                {isSaved ? 'Saved' : 'Save to My Photos'}
                            </button>

                            {canManage && (
                                <>
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => setIsEditing(true)}
                                    >
                                        Edit caption
                                    </button>

                                    <button
                                        type="button"
                                        className="btn btn-secondary photos-danger-btn"
                                        onClick={() => onDelete(photo)}
                                    >
                                        Delete
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

function formatDate(value) {
    return new Intl.DateTimeFormat('en', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(new Date(value))
}


export default PhotoLightbox