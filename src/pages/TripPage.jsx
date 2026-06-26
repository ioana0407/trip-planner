import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import EditTripModal from '../components/trip/EditTripModal'
import TripDashboard from '../components/trip/TripDashboard'
import TripHero from '../components/trip/TripHero'
import TripMembersModal from '../components/trip/TripMembersModal'
import TripSummary from '../components/trip/TripSummary'
import '../styles/pages/trip-page.css'
import { getTripExpenses, getTripSettlements } from '../services/expenseService'
import { getTripActivities } from '../services/activityService'
import { getTripDocuments } from '../services/documentService'
import { getTripPhotos } from '../services/photoService'
import { supabase } from '../lib/supabaseClient'
import { getProfileByEmail } from '../services/profileService'
import {
    addTripMember,
    getTripById,
    getTripMembers,
    removeTripMember,
    updateTrip,
} from '../services/tripService'

const INITIAL_EDIT_FORM = {
    title: '',
    destination: '',
    start_date: '',
    end_date: '',
    description: '',
    status: 'planned',
}

function getTripFormData(trip) {
    if (!trip) return INITIAL_EDIT_FORM

    return {
        title: trip.title || '',
        destination: trip.destination || '',
        start_date: trip.start_date || '',
        end_date: trip.end_date || '',
        description: trip.description || '',
        status: trip.status || 'planned',
    }
}

function TripPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const [expenses, setExpenses] = useState([])
    const [settlements, setSettlements] = useState([])
    const [activities, setActivities] = useState([])
    const [documents, setDocuments] = useState([])
    const [photos, setPhotos] = useState([])
    const [session, setSession] = useState(null)
    const [trip, setTrip] = useState(null)
    const [members, setMembers] = useState([])
    const [loading, setLoading] = useState(true)

    const [showMembersModal, setShowMembersModal] = useState(false)
    const [showEditTripModal, setShowEditTripModal] = useState(false)

    const [memberEmail, setMemberEmail] = useState('')
    const [memberMessage, setMemberMessage] = useState('')
    const [editFormData, setEditFormData] = useState(INITIAL_EDIT_FORM)

    const isTripAdmin = session?.user?.id === trip?.created_by

    const loadTripData = async () => {
        const [tripData, membersData, expensesData, settlementsData, activitiesData, documentsData, photosData,] = await Promise.all([
            getTripById(id),
            getTripMembers(id),
            getTripExpenses(id),
            getTripSettlements(id),
            getTripActivities(id),
            getTripDocuments(id),
            getTripPhotos(id),
        ])

        setTrip(tripData)
        setMembers(membersData)
        setExpenses(expensesData)
        setSettlements(settlementsData)
        setActivities(activitiesData)
        setDocuments(documentsData)
        setPhotos(photosData)
        setEditFormData(getTripFormData(tripData))
    }

    useEffect(() => {
        const init = async () => {
            try {
                const {
                    data: { session: currentSession },
                } = await supabase.auth.getSession()

                setSession(currentSession)

                if (!currentSession) {
                    navigate('/', { replace: true })
                    return
                }

                await loadTripData()
            } catch (error) {
                console.log(error)
            } finally {
                setLoading(false)
            }
        }

        init()
    }, [id, navigate])

    const closeMembersModal = () => {
        setShowMembersModal(false)
        setMemberEmail('')
        setMemberMessage('')
    }

    const handleEditTripChange = (e) => {
        const { name, value } = e.target

        setEditFormData((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleAddMember = async (e) => {
        e.preventDefault()
        setMemberMessage('')

        try {
            const profile = await getProfileByEmail(memberEmail)
            const isAlreadyMember = members.some(
                (member) => member.user_id === profile.id
            )

            if (isAlreadyMember) {
                setMemberMessage('This user is already a member of the trip.')
                return
            }

            await addTripMember({
                trip_id: id,
                user_id: profile.id,
                role: 'member',
            })

            await loadTripData()
            setMemberEmail('')
        } catch (error) {
            console.log(error)
            setMemberMessage(
                'Could not add member. Make sure the user already has an account.'
            )
        }
    }

    const handleRemoveMember = async (member) => {
        if (!isTripAdmin || member.user_id === trip?.created_by) {
            return
        }

        const confirmed = window.confirm('Remove this member from the trip?')

        if (!confirmed) {
            return
        }

        try {
            await removeTripMember(member.id)
            await loadTripData()
        } catch (error) {
            console.log(error)
            setMemberMessage('Could not remove member.')
        }
    }

    const handleUpdateTrip = async (e) => {
        e.preventDefault()

        try {
            await updateTrip(trip.trip_id, editFormData)
            await loadTripData()
            setShowEditTripModal(false)
        } catch (error) {
            console.log(error)
        }
    }

    if (loading) {
        return (
            <AppLayout>
                <p className="muted">Loading trip...</p>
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
            <TripHero
                trip={trip}
                isTripAdmin={isTripAdmin}
                onEdit={() => setShowEditTripModal(true)}
            />

            <TripSummary
                trip={trip}
                members={members}
                isTripAdmin={isTripAdmin}
                onOpenMembersModal={() => setShowMembersModal(true)}
            />

            <TripDashboard
                trip={trip}
                expenses={expenses}
                settlements={settlements}
                activities={activities}
                documents={documents}
                photos={photos}
                currentUserId={session?.user?.id}
            />

            <TripMembersModal
                isOpen={showMembersModal}
                isTripAdmin={isTripAdmin}
                trip={trip}
                members={members}
                memberEmail={memberEmail}
                memberMessage={memberMessage}
                onClose={closeMembersModal}
                onMemberEmailChange={setMemberEmail}
                onAddMember={handleAddMember}
                onRemoveMember={handleRemoveMember}
                onNavigateToProfile={(userId) => navigate(`/profile/${userId}`)}
            />

            <EditTripModal
                isOpen={showEditTripModal}
                editFormData={editFormData}
                onClose={() => setShowEditTripModal(false)}
                onChange={handleEditTripChange}
                onSubmit={handleUpdateTrip}
            />
        </AppLayout>
    )
}

export default TripPage