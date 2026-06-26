function PhotoGrid({
    photos,
    onOpenPhoto,
    emptyTitle = 'No photos yet',
    emptyText = 'Upload the first memories from this trip.',
}) {
    if (!photos.length) {
        return (
            <div className="card photo-empty-card">
                <h3 className="card-title-text">{emptyTitle}</h3>
                <p className="text-card-soft">{emptyText}</p>
            </div>
        )
    }

    return (
        <div className="photo-grid">
            {photos.map((photo, index) => (
                <button
                    key={photo.photo_id}
                    type="button"
                    className="photo-thumb"
                    onClick={() => onOpenPhoto(index)}
                >
                    <img src={photo.image_url} alt={photo.caption || 'Trip photo'} />
                </button>
            ))}
        </div>
    )
}

export default PhotoGrid