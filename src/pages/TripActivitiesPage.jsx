import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import PageHero from '../components/PageHero'
import ActivityFormModal from '../components/activities/ActivityFormModal'
import ActivityList from '../components/activities/ActivityList'
import ActivityFilters from '../components/activities/ActivityFilters'
import '../styles/pages/activities-page.css'
import { supabase } from '../lib/supabaseClient'
import {
    buildActivityFormInitialValues,
    buildActivityPayloadFromForm,
    createActivity,
    deleteActivity,
    getTripActivities,
    joinActivity,
    leaveActivity,
    updateActivity,
} from '../services/activityService'
import { getTripById, getTripMembers } from '../services/tripService'
import '../styles/pages/activities-page.css'

const DEFAULT_FILTERS = {
    status: 'all',
    type: 'all',
    search: '',
}

function TripActivitiesPage() {
    const { id } = useParams()
    const navigate = useNavigate()

    const [session, setSession] = useState(null)
    const [trip, setTrip] = useState(null)
    const [members, setMembers] = useState([])
    const [activities, setActivities] = useState([])

    const [loading, setLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')
    const [successMessage, setSuccessMessage] = useState('')
    const [showActivityModal, setShowActivityModal] = useState(false)
    const [editingActivity, setEditingActivity] = useState(null)
    const [showFilters, setShowFilters] = useState(false)
    const [filters, setFilters] = useState(DEFAULT_FILTERS)

    const currentUserId = session?.user?.id || ''

    const currentMember = useMemo(() => {
        return members.find((member) => member.user_id === currentUserId)
    }, [members, currentUserId])

    const isAdmin = trip?.created_by === currentUserId || currentMember?.role === 'admin'

    const loadPageData = async () => {
        const [tripData, membersData, activitiesData] = await Promise.all([
            getTripById(id),
            getTripMembers(id),
            getTripActivities(id),
        ])

        setTrip(tripData)
        setMembers(membersData)
        setActivities(activitiesData)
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

                await loadPageData()
            } catch (error) {
                console.log(error)
                setErrorMessage(error.message || 'Could not load trip activities.')
            } finally {
                setLoading(false)
            }
        }

        init()
    }, [id, navigate])

    const filteredActivities = useMemo(() => {
        const searchValue = filters.search.trim().toLowerCase()

        return activities.filter((activity) => {
            const matchesStatus =
                filters.status === 'all' || activity.status === filters.status

            const matchesType =
                filters.type === 'all' || activity.activity_type === filters.type

            const matchesSearch =
                !searchValue ||
                activity.title.toLowerCase().includes(searchValue) ||
                activity.location_name?.toLowerCase().includes(searchValue)

            return matchesStatus && matchesType && matchesSearch
        })
    }, [activities, filters])

    const openCreateModal = () => {
        setEditingActivity(null)
        setErrorMessage('')
        setSuccessMessage('')
        setShowActivityModal(true)
    }

    const openEditModal = (activity) => {
        setEditingActivity(activity)
        setErrorMessage('')
        setSuccessMessage('')
        setShowActivityModal(true)
    }

    const closeActivityModal = () => {
        setShowActivityModal(false)
        setEditingActivity(null)
    }

    const handleFilterChange = (event) => {
        const { name, value } = event.target

        setFilters((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleResetFilters = () => {
        setFilters(DEFAULT_FILTERS)
    }

    const handleSubmitActivity = async (formData) => {
        setErrorMessage('')
        setSuccessMessage('')

        try {
            const payload = buildActivityPayloadFromForm(formData)

            if (editingActivity) {
                await updateActivity(editingActivity.activity_id, payload)
                setSuccessMessage('Activity updated successfully.')
            } else {
                await createActivity(payload)
                setSuccessMessage('Activity created successfully.')
            }

            await loadPageData()
            closeActivityModal()
        } catch (error) {
            console.log(error)
            setErrorMessage(error.message || 'Could not save activity.')
        }
    }

    const handleDeleteActivity = async (activity) => {
        const confirmed = window.confirm('Delete this activity?')
        if (!confirmed) return

        setErrorMessage('')
        setSuccessMessage('')

        try {
            await deleteActivity(activity.activity_id)
            await loadPageData()
            setSuccessMessage('Activity deleted successfully.')
        } catch (error) {
            console.log(error)
            setErrorMessage(error.message || 'Could not delete activity.')
        }
    }

    const handleJoinActivity = async (activity) => {
        setErrorMessage('')
        setSuccessMessage('')

        try {
            await joinActivity(activity.activity_id, currentUserId)
            await loadPageData()
            setSuccessMessage('You joined the activity.')
        } catch (error) {
            console.log(error)
            setErrorMessage(error.message || 'Could not join activity.')
        }
    }

    const handleLeaveActivity = async (activity) => {
        setErrorMessage('')
        setSuccessMessage('')

        try {
            await leaveActivity(activity.activity_id, currentUserId)
            await loadPageData()
            setSuccessMessage('You left the activity.')
        } catch (error) {
            console.log(error)
            setErrorMessage(error.message || 'Could not leave activity.')
        }
    }

    if (loading) {
        return (
            <AppLayout>
                <p className="muted">Loading activities...</p>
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
                eyebrow="Trip planner"
                title={trip.title}
                subtitle={`Plan activities for ${trip.destination} and let members join the optional ones.`}
                secondaryActionLabel="Back to trip"
                onSecondaryAction={() => navigate(`/trip/${id}`)}
                primaryActionLabel="Add activity"
                onPrimaryAction={openCreateModal}
                showPrimaryAction={isAdmin}
            />

            {errorMessage ? (
                <p className="message message-error">{errorMessage}</p>
            ) : null}

            {successMessage ? (
                <p className="message message-success">{successMessage}</p>
            ) : null}

            <section className="page-section">
                <div className="activity-list-header">
                    <h2 className="section-title-text">Trip schedule</h2>
                    <span className="count-pill">{filteredActivities.length}</span>
                </div>

                <div className="activity-list-toolbar">
                    <ActivityFilters
                        filters={filters}
                        isOpen={showFilters}
                        onToggle={() => setShowFilters((prev) => !prev)}
                        onChange={handleFilterChange}
                        onReset={handleResetFilters}
                    />
                </div>

                <ActivityList
                    activities={filteredActivities}
                    members={members}
                    currentUserId={currentUserId}
                    isAdmin={isAdmin}
                    onJoin={handleJoinActivity}
                    onLeave={handleLeaveActivity}
                    onEdit={openEditModal}
                    onDelete={handleDeleteActivity}
                />
            </section>

            <ActivityFormModal
                isOpen={showActivityModal}
                activity={editingActivity}
                initialValues={buildActivityFormInitialValues({
                    tripId: id,
                    currentUserId,
                    activity: editingActivity,
                })}
                onClose={closeActivityModal}
                onSubmit={handleSubmitActivity}
            />
        </AppLayout>
    )
}

export default TripActivitiesPage