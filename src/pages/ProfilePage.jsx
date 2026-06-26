import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import EditProfileModal from '../components/profile/EditProfileModal'
import ProfileHeader from '../components/profile/ProfileHeader'
import ProfileTripsList from '../components/profile/ProfileTripsList'
import { supabase } from '../lib/supabaseClient'
import {
    getProfileById,
    getProfilesByIds,
    updateProfile,
} from '../services/profileService'
import { getUserTrips } from '../services/tripService'
import '../styles/pages/profile-page.css'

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

function ProfilePage() {
    const navigate = useNavigate()

    const [profile, setProfile] = useState(null)
    const [trips, setTrips] = useState([])
    const [creatorMap, setCreatorMap] = useState({})
    const [loading, setLoading] = useState(true)
    const [message, setMessage] = useState('')

    const [showEditModal, setShowEditModal] = useState(false)
    const [editName, setEditName] = useState('')

    useEffect(() => {
        const loadProfilePage = async () => {
            try {
                const {
                    data: { session },
                } = await supabase.auth.getSession()

                if (!session) {
                    navigate('/', { replace: true })
                    return
                }

                const [profileData, tripsData] = await Promise.all([
                    getProfileById(session.user.id),
                    getUserTrips(session.user.id),
                ])

                const creators = await buildCreatorMap(tripsData)

                setProfile(profileData)
                setEditName(profileData.full_name || '')
                setTrips(tripsData)
                setCreatorMap(creators)
            } catch (error) {
                console.log(error)
                setMessage('Could not load profile data.')
            } finally {
                setLoading(false)
            }
        }

        loadProfilePage()
    }, [navigate])

    const sortedTrips = useMemo(() => {
        return [...trips].sort(
            (a, b) => new Date(b.created_at) - new Date(a.created_at)
        )
    }, [trips])

    const tripsCreatedCount = useMemo(() => {
        if (!profile) return 0
        return trips.filter((trip) => trip.created_by === profile.id).length
    }, [trips, profile])

    const tripsJoinedCount = useMemo(() => {
        if (!profile) return 0
        return trips.filter((trip) => trip.created_by !== profile.id).length
    }, [trips, profile])

    const closeEditModal = () => {
        setShowEditModal(false)
    }

    const handleUpdateProfile = async (e) => {
        e.preventDefault()
        setMessage('')

        try {
            const {
                data: { session },
            } = await supabase.auth.getSession()

            if (!session) {
                setMessage('You are not authenticated.')
                return
            }

            const updatedProfile = await updateProfile(session.user.id, {
                full_name: editName,
            })

            setProfile(updatedProfile)
            closeEditModal()
        } catch (error) {
            console.log(error)
            setMessage('Could not update profile.')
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
        <AppLayout>
            {message ? (
                <div className="message message-error">{message}</div>
            ) : null}

            <ProfileHeader
                profile={profile}
                tripsCreatedCount={tripsCreatedCount}
                tripsJoinedCount={tripsJoinedCount}
                onEdit={() => setShowEditModal(true)}
            />

            <ProfileTripsList
                trips={sortedTrips}
                creatorMap={creatorMap}
                currentUserId={profile?.id}
                onTripClick={(tripId) => navigate(`/trip/${tripId}`)}
            />

            <EditProfileModal
                isOpen={showEditModal}
                editName={editName}
                onClose={closeEditModal}
                onChange={setEditName}
                onSubmit={handleUpdateProfile}
            />
        </AppLayout>
    )
}

export default ProfilePage