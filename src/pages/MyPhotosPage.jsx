import { useEffect, useMemo, useState } from 'react'
import AppLayout from '../components/layout/AppLayout'
import PhotoGrid from '../components/photos/PhotoGrid'
import PhotoLightbox from '../components/photos/PhotoLightbox'
import PageHero from '../components/PageHero'
import {
    getMySavedPhotos,
    removePhotoFromMyPhotos,
} from '../services/photoService'
import { supabase } from '../lib/supabaseClient'
import '../styles/pages/photos-page.css'
import '../styles/pages/library-page.css'

function MyPhotosPage() {
    const [photos, setPhotos] = useState([])
    const [user, setUser] = useState(null)
    const [tripFilter, setTripFilter] = useState('all')
    const [activePhotoIndex, setActivePhotoIndex] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const load = async () => {
            try {
                const {
                    data: { session },
                } = await supabase.auth.getSession()

                if (!session) return

                setUser(session.user)

                const savedPhotos = await getMySavedPhotos(session.user.id)
                setPhotos(savedPhotos)
            } catch (error) {
                console.log(error)
            } finally {
                setLoading(false)
            }
        }

        load()
    }, [])

    const trips = useMemo(() => {
        const map = new Map()

        photos.forEach((photo) => {
            if (photo.trip?.trip_id) {
                map.set(photo.trip.trip_id, photo.trip)
            }
        })

        return Array.from(map.values())
    }, [photos])

    const filteredPhotos = useMemo(() => {
        if (tripFilter === 'all') return photos

        return photos.filter((photo) => photo.trip_id === tripFilter)
    }, [photos, tripFilter])

    const activePhoto =
        activePhotoIndex === null ? null : filteredPhotos[activePhotoIndex] || null

    const handleRemoveSavedPhoto = async (photo) => {
        try {
            await removePhotoFromMyPhotos(user.id, photo.photo_id)

            setPhotos((prev) =>
                prev.filter((item) => item.photo_id !== photo.photo_id)
            )

            setActivePhotoIndex(null)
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

    return (
        <AppLayout>
            <PageHero
                eyebrow="Personal library"
                title="My Photos"
                subtitle="View the photos you saved from your trip albums."
            />

            <section className="page-section">
                <div className="library-toolbar">
                    <div>
                        <h2 className="section-title-text">Saved photos</h2>
                        <p className="page-subtitle-text">
                            {filteredPhotos.length} photo
                            {filteredPhotos.length === 1 ? '' : 's'}
                        </p>
                    </div>

                    <label className="library-filter">
                        <span>Trip</span>
                        <select
                            className="input"
                            value={tripFilter}
                            onChange={(event) => setTripFilter(event.target.value)}
                        >
                            <option value="all">All trips</option>
                            {trips.map((trip) => (
                                <option key={trip.trip_id} value={trip.trip_id}>
                                    {trip.title}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>

                <PhotoGrid
                    photos={filteredPhotos}
                    onOpenPhoto={setActivePhotoIndex}
                    emptyTitle="No saved photos yet"
                    emptyText="Save your favorite photos from trip albums and they will appear here."
                />
            </section>

            <PhotoLightbox
                photo={activePhoto}
                canManage={false}
                isSaved
                onClose={() => setActivePhotoIndex(null)}
                onPrevious={goPrevious}
                onNext={goNext}
                onDelete={() => { }}
                onUpdateCaption={() => { }}
                onToggleSaved={handleRemoveSavedPhoto}
            />
        </AppLayout>
    )
}

export default MyPhotosPage