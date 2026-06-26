import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import ProfileHeader from '../components/profile/ProfileHeader'
import ProfileTripsList from '../components/profile/ProfileTripsList'
import { supabase } from '../lib/supabaseClient'
import { getProfileById } from '../services/profileService'
import { getUserTrips } from '../services/tripService'

function PublicProfilePage() {
    const { id } = useParams()
    const navigate = useNavigate()

    const [profile, setProfile] = useState(null)
    const [trips, setTrips] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const loadPublicProfilePage = async () => {
            try {
                const {
                    data: { session },
                } = await supabase.auth.getSession()

                if (!session) {
                    window.location.href = '/'
                    return
                }

                const [profileData, tripsData] = await Promise.all([
                    getProfileById(id),
                    getUserTrips(id),
                ])

                setProfile(profileData)
                setTrips(tripsData)
            } catch (error) {
                console.log(error)
            } finally {
                setLoading(false)
            }
        }

        loadPublicProfilePage()
    }, [id])

    const sortedTrips = useMemo(() => {
        return [...trips].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    }, [trips])

    const tripsCreatedCount = useMemo(() => {
        if (!profile) return 0
        return trips.filter((trip) => trip.created_by === profile.id).length
    }, [trips, profile])

    const tripsJoinedCount = useMemo(() => {
        if (!profile) return 0
        return trips.filter((trip) => trip.created_by !== profile.id).length
    }, [trips, profile])

    if (loading) {
        return (
            <AppLayout>
                <p className="muted">Loading profile...</p>
            </AppLayout>
        )
    }

    if (!profile) {
        return (
            <AppLayout>
                <p className="muted">Profile not found.</p>
            </AppLayout>
        )
    }

    return (
        <AppLayout>
            <ProfileHeader
                profile={profile}
                tripsCreatedCount={tripsCreatedCount}
                tripsJoinedCount={tripsJoinedCount}
                subtitle="Public profile"
            />

            <ProfileTripsList
                trips={sortedTrips}
                currentUserId={profile.id}
                title="Trips"
                showCreator={false}
                onTripClick={(tripId) => navigate(`/trip/${tripId}`)}
            />
        </AppLayout>
    )
}

export default PublicProfilePage