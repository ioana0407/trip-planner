import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import PageHero from '../components/PageHero'
import PhotoGrid from '../components/photos/PhotoGrid'
import PhotoLightbox from '../components/photos/PhotoLightbox'
import PhotoToolbar from '../components/photos/PhotoToolbar'
import PhotoUploadModal from '../components/photos/PhotoUploadModal'
import {
    deleteTripPhoto,
    getSavedPhotoIds,
    getTripPhotos,
    removePhotoFromMyPhotos,
    savePhotoToMyPhotos,
    updateTripPhoto,
} from '../services/photoService'
import { getTripById, getTripMembers } from '../services/tripService'
import { supabase } from '../lib/supabaseClient'
import '../styles/pages/photos-page.css'

function TripPhotosPage() {
    const { id } = useParams()
    const navigate = useNavigate()

    const [trip, setTrip] = useState(null)
    const [members, setMembers] = useState([])
    const [photos, setPhotos] = useState([])
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    const [showUploadModal, setShowUploadModal] = useState(false)
    const [uploaderFilter, setUploaderFilter] = useState('all')
    const [activePhotoIndex, setActivePhotoIndex] = useState(null)
    const [savedPhotoIds, setSavedPhotoIds] = useState([])

    const loadPhotosPage = async () => {
        const {
            data: { session },
        } = await supabase.auth.getSession()

        if (!session) {
            navigate('/', { replace: true })
            return
        }

        setUser(session.user)

        const [tripData, membersData, photosData, savedIdsData] = await Promise.all([
            getTripById(id),
            getTripMembers(id),
            getTripPhotos(id),
            getSavedPhotoIds(session.user.id),
        ])

        setTrip(tripData)
        setMembers(membersData)
        setPhotos(photosData)
        setSavedPhotoIds(savedIdsData)
    }

    const handleToggleSavedPhoto = async (photo) => {
        try {
            const isSaved = savedPhotoIds.includes(photo.photo_id)

            if (isSaved) {
                await removePhotoFromMyPhotos(user.id, photo.photo_id)
                setSavedPhotoIds((prev) =>
                    prev.filter((id) => id !== photo.photo_id)
                )
            } else {
                await savePhotoToMyPhotos(user.id, photo.photo_id)
                setSavedPhotoIds((prev) => [...prev, photo.photo_id])
            }
        } catch (error) {
            console.log(error)
        }
    }

    useEffect(() => {
        const load = async () => {
            try {
                await loadPhotosPage()
            } catch (error) {
                console.log(error)
            } finally {
                setLoading(false)
            }
        }

        load()
    }, [id, navigate])

    const filteredPhotos = useMemo(() => {
        if (uploaderFilter === 'all') return photos

        return photos.filter((photo) => photo.uploaded_by === uploaderFilter)
    }, [photos, uploaderFilter])

    const activePhoto =
        activePhotoIndex === null ? null : filteredPhotos[activePhotoIndex] || null

    const isAdmin = trip?.created_by === user?.id

    const handleUploaded = (uploadedPhotos) => {
        setPhotos((prev) => [...uploadedPhotos, ...prev])
    }

    const handleDeletePhoto = async (photo) => {
        const confirmed = window.confirm('Delete this photo?')

        if (!confirmed) return

        try {
            await deleteTripPhoto(photo)

            setPhotos((prev) =>
                prev.filter((item) => item.photo_id !== photo.photo_id)
            )

            setActivePhotoIndex(null)
        } catch (error) {
            console.log(error)
        }
    }

    const handleUpdateCaption = async (photo, caption) => {
        try {
            const updatedPhoto = await updateTripPhoto(photo.photo_id, { caption })

            setPhotos((prev) =>
                prev.map((item) =>
                    item.photo_id === updatedPhoto.photo_id ? updatedPhoto : item
                )
            )
        } catch (error) {
            console.log(error)
        }
    }

    const goPrevious = () => {
        setActivePhotoIndex((prev) => {
            if (prev === null) return null
            return prev === 0 ? filteredPhotos.length - 1 : prev - 1
        })
    }

    const goNext = () => {
        setActivePhotoIndex((prev) => {
            if (prev === null) return null
            return prev === filteredPhotos.length - 1 ? 0 : prev + 1
        })
    }

    if (loading) {
        return (
            <AppLayout>
                <p className="muted">Loading photos...</p>
            </AppLayout>
        )
    }

    if (!trip) {
        return (
            <AppLayout>
                <p className="muted">Trip does not exist.</p>
            </AppLayout>
        )
    }

    return (
        <AppLayout>
            <PageHero
                eyebrow="Trip photos"
                title={trip.title}
                subtitle={`Collect shared memories from ${trip.destination} in one album.`}
                secondaryActionLabel="Back to trip"
                onSecondaryAction={() => navigate(`/trip/${id}`)}
                primaryActionLabel="Upload photos"
                onPrimaryAction={() => setShowUploadModal(true)}
            />

            <section className="page-section">
                <PhotoToolbar
                    photosCount={filteredPhotos.length}
                    members={members}
                    currentUserId={user?.id}
                    uploaderFilter={uploaderFilter}
                    onUploaderFilterChange={setUploaderFilter}
                />

                <PhotoGrid
                    photos={filteredPhotos}
                    onOpenPhoto={setActivePhotoIndex}
                />
            </section>

            <PhotoUploadModal
                isOpen={showUploadModal}
                onClose={() => setShowUploadModal(false)}
                tripId={id}
                currentUserId={user?.id}
                onUploaded={handleUploaded}
            />

            <PhotoLightbox
                photo={activePhoto}
                canManage={!!activePhoto && (isAdmin || activePhoto.uploaded_by === user?.id)}
                onClose={() => setActivePhotoIndex(null)}
                onPrevious={goPrevious}
                onNext={goNext}
                onDelete={handleDeletePhoto}
                onUpdateCaption={handleUpdateCaption}
                isSaved={!!activePhoto && savedPhotoIds.includes(activePhoto.photo_id)}
                onToggleSaved={handleToggleSavedPhoto}
            />
        </AppLayout>
    )
}

export default TripPhotosPage