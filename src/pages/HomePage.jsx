import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import HomeTripSection from '../components/home/HomeTripSection'
import TripFormModal from '../components/home/TripFormModal'
import { supabase } from '../lib/supabaseClient'
import { getProfileById, getProfilesByIds } from '../services/profileService'
import {
    addTripMember,
    createTrip,
    deleteTrip,
    getUserTrips,
    updateTrip,
} from '../services/tripService'
import '../styles/pages/documents-page.css'

const INITIAL_FORM_DATA = {
    title: '',
    destination: '',
    start_date: '',
    end_date: '',
    description: '',
    status: 'planned',
}

function getTripFormData(trip) {
    if (!trip) {
        return INITIAL_FORM_DATA
    }

    return {
        title: trip.title || '',
        destination: trip.destination || '',
        start_date: trip.start_date || '',
        end_date: trip.end_date || '',
        description: trip.description || '',
        status: trip.status || 'planned',
    }
}

async function buildCreatorMap(tripsData) {
    const creatorIds = [
        ...new Set(tripsData.map((trip) => trip.created_by).filter(Boolean)),
    ]

    if (creatorIds.length === 0) {
        return {}
    }

    const creators = await getProfilesByIds(creatorIds)

    return creators.reduce((map, creator) => {
        map[creator.id] = creator
        return map
    }, {})
}

function HomePage() {
    const navigate = useNavigate()

    const [session, setSession] = useState(null)
    const [profile, setProfile] = useState(null)
    const [trips, setTrips] = useState([])
    const [creatorMap, setCreatorMap] = useState({})
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(true)

    const [showCreateModal, setShowCreateModal] = useState(false)
    const [editingTrip, setEditingTrip] = useState(null)
    const [showActiveTrips, setShowActiveTrips] = useState(true)
    const [showInactiveTrips, setShowInactiveTrips] = useState(false)
    const [formData, setFormData] = useState(INITIAL_FORM_DATA)

    const sortedTrips = useMemo(() => {
        return [...trips].sort(
            (a, b) => new Date(b.created_at) - new Date(a.created_at)
        )
    }, [trips])

    const activeTrips = useMemo(() => {
        return sortedTrips.filter(
            (trip) => !['completed', 'cancelled'].includes(trip.status)
        )
    }, [sortedTrips])

    const inactiveTrips = useMemo(() => {
        return sortedTrips.filter((trip) =>
            ['completed', 'cancelled'].includes(trip.status)
        )
    }, [sortedTrips])

    const resetForm = () => {
        setFormData(INITIAL_FORM_DATA)
        setEditingTrip(null)
    }

    const closeModal = () => {
        setShowCreateModal(false)
        resetForm()
    }

    const loadPageData = async (userId) => {
        const [profileData, tripsData] = await Promise.all([
            getProfileById(userId),
            getUserTrips(userId),
        ])

        const creators = await buildCreatorMap(tripsData)

        setProfile(profileData)
        setTrips(tripsData)
        setCreatorMap(creators)
    }

    useEffect(() => {
        const checkSession = async () => {
            try {
                const {
                    data: { session: currentSession },
                } = await supabase.auth.getSession()

                if (!currentSession) {
                    navigate('/', { replace: true })
                    return
                }

                setSession(currentSession)
                await loadPageData(currentSession.user.id)
            } catch (error) {
                console.log(error)
                setMessage('Could not load page data.')
            } finally {
                setLoading(false)
            }
        }

        checkSession()
    }, [navigate])

    const handleChange = (e) => {
        const { name, value } = e.target

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleOpenCreateModal = () => {
        resetForm()
        setShowCreateModal(true)
    }

    const handleEditClick = (trip) => {
        setEditingTrip(trip)
        setFormData(getTripFormData(trip))
        setShowCreateModal(true)
    }

    const handleSaveTrip = async (e) => {
        e.preventDefault()
        if (!session?.user) {
            return
        }
        try {
            setMessage('')
            if (editingTrip) {
                await updateTrip(editingTrip.trip_id, formData)
                await loadPageData(session.user.id)
                setMessage('Trip updated successfully.')
                closeModal()
                return
            }
            const createdTrip = await createTrip({
                created_by: session.user.id,
                ...formData,
            })
            await addTripMember({
                trip_id: createdTrip.trip_id,
                user_id: session.user.id,
                role: 'admin',
            })
            closeModal()
            navigate(`/trip/${createdTrip.trip_id}`)
        } catch (error) {
            console.log(error)
            setMessage(
                editingTrip ? 'Could not update trip.' : 'Could not create trip.'
            )
        }
    }

    const handleDeleteTrip = async (tripId) => {
        if (!session?.user) {
            return
        }

        const confirmed = window.confirm(
            'Are you sure you want to delete this trip?'
        )

        if (!confirmed) {
            return
        }

        try {
            setMessage('')
            await deleteTrip(tripId)
            await loadPageData(session.user.id)
            setMessage('Trip deleted successfully.')
        } catch (error) {
            console.log(error)
            setMessage('Could not delete trip.')
        }
    }

    if (loading) {
        return (
            <AppLayout>
                <p className="muted">Loading...</p>
            </AppLayout>
        )
    }

    return (
        <AppLayout
            title={`Hi, ${profile?.full_name || 'User'}`}
            subtitle="Here are your trips."
        >
            <div className="page-actions">
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleOpenCreateModal}
                >
                    Create trip
                </button>
            </div>

            {message ? <div className="message">{message}</div> : null}

            <div className="section-divider" />

            <HomeTripSection
                title="Active trips"
                trips={activeTrips}
                creatorMap={creatorMap}
                currentUserId={session?.user?.id}
                isOpen={showActiveTrips}
                emptyMessage="No active trips."
                onToggle={() => setShowActiveTrips((prev) => !prev)}
                onOpenTrip={(tripId) => navigate(`/trip/${tripId}`)}
                onEditTrip={handleEditClick}
                onDeleteTrip={handleDeleteTrip}
            />

            <HomeTripSection
                title="Inactive trips"
                trips={inactiveTrips}
                creatorMap={creatorMap}
                currentUserId={session?.user?.id}
                isOpen={showInactiveTrips}
                emptyMessage="No inactive trips."
                onToggle={() => setShowInactiveTrips((prev) => !prev)}
                onOpenTrip={(tripId) => navigate(`/trip/${tripId}`)}
                onEditTrip={handleEditClick}
                onDeleteTrip={handleDeleteTrip}
            />

            <TripFormModal
                isOpen={showCreateModal}
                editingTrip={editingTrip}
                formData={formData}
                onClose={closeModal}
                onChange={handleChange}
                onSubmit={handleSaveTrip}
            />
        </AppLayout>
    )
}

export default HomePage