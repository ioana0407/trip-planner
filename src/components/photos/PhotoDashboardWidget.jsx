import { Link } from 'react-router-dom'

function PhotoDashboardWidget({ trip, photos = [], currentUserId }) {
    const uploadedByMe = photos.filter(
        (photo) => photo.uploaded_by === currentUserId
    ).length

    const previewPhotos = photos.slice(0, 4)

    return (
        <Link
            to={`/trip/${trip.trip_id}/photos`}
            className="trip-card trip-dashboard-card card hover-lift dashboard-widget-rich"
        >
            <div className="trip-dashboard-card-header">
                <h4 className="card-title-text">Photos</h4>
            </div>

            {previewPhotos.length > 0 ? (
                <div className="photo-widget-preview">
                    {previewPhotos.map((photo) => (
                        <img
                            key={photo.photo_id}
                            src={photo.image_url}
                            alt={photo.caption || 'Trip photo'}
                        />
                    ))}
                </div>
            ) : (
                <div className="dashboard-empty-preview">
                    Shared trip album
                </div>
            )}

            <div className="dashboard-widget-footer-row">
                <span>{photos.length} photos</span>
                <strong>{uploadedByMe} by you</strong>
            </div>
        </Link>
    )
}

export default PhotoDashboardWidget