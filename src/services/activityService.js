import { supabase } from '../lib/supabaseClient'

const ACTIVITY_SELECT = `
    activity_id,
    trip_id,
    created_by,
    title,
    description,
    activity_date,
    start_time,
    end_time,
    location_name,
    status,
    activity_type,
    created_at,
    creator:created_by (
        id,
        full_name,
        email
    ),
    activity_participants (
        id,
        activity_id,
        user_id,
        joined_at,
        profiles:user_id (
            id,
            full_name,
            email
        )
    )
`

export async function getTripActivities(tripId) {
    const { data, error } = await supabase
        .from('trip_activities')
        .select(ACTIVITY_SELECT)
        .eq('trip_id', tripId)
        .order('activity_date', { ascending: true })
        .order('start_time', { ascending: true })
    if (error) throw error
    return (data || []).map(normalizeActivity)
}

export async function createActivity(activityData) {
    validateActivityInput(activityData)
    const { data, error } = await supabase
        .from('trip_activities')
        .insert([activityData])
        .select(ACTIVITY_SELECT)
        .single()
    if (error) throw error
    return normalizeActivity(data)
}

export async function updateActivity(activityId, activityData) {
    validateActivityInput(activityData)

    const { data, error } = await supabase
        .from('trip_activities')
        .update(activityData)
        .eq('activity_id', activityId)
        .select(ACTIVITY_SELECT)
        .single()

    if (error) throw error

    return normalizeActivity(data)
}

export async function deleteActivity(activityId) {
    const { error } = await supabase
        .from('trip_activities')
        .delete()
        .eq('activity_id', activityId)

    if (error) throw error
}

export async function joinActivity(activityId, userId) {
    if (!activityId || !userId) {
        throw new Error('Activity and user are required.')
    }
    const { error } = await supabase
        .from('activity_participants')
        .upsert(
            [{ activity_id: activityId, user_id: userId }],
            { onConflict: 'activity_id,user_id' }
        )
    if (error) throw error
}

export async function leaveActivity(activityId, userId) {
    if (!activityId || !userId) {
        throw new Error('Activity and user are required.')
    }
    const { error } = await supabase
        .from('activity_participants')
        .delete()
        .eq('activity_id', activityId)
        .eq('user_id', userId)
    if (error) throw error
}

export function buildActivityFormInitialValues({
    tripId,
    currentUserId,
    activity = null,
}) {
    if (activity) {
        return {
            trip_id: activity.trip_id || tripId,
            created_by: activity.created_by || currentUserId,
            title: activity.title || '',
            description: activity.description || '',
            activity_date: activity.activity_date || '',
            start_time: toTimeInput(activity.start_time),
            end_time: toTimeInput(activity.end_time),
            location_name: activity.location_name || '',
            status: activity.status || 'planned',
            activity_type: activity.activity_type || 'optional',
        }
    }

    return {
        trip_id: tripId,
        created_by: currentUserId,
        title: '',
        description: '',
        activity_date: new Date().toISOString().slice(0, 10),
        start_time: '',
        end_time: '',
        location_name: '',
        status: 'planned',
        activity_type: 'optional',
    }
}

export function buildActivityPayloadFromForm(formData) {
    return {
        trip_id: formData.trip_id,
        created_by: formData.created_by,
        title: formData.title.trim(),
        description: formData.description?.trim() || null,
        activity_date: formData.activity_date,
        start_time: formData.start_time,
        end_time: formData.end_time || null,
        location_name: formData.location_name?.trim() || null,
        status: formData.status,
        activity_type: formData.activity_type,
    }
}

function normalizeActivity(activity) {
    return {
        ...activity,
        creator: Array.isArray(activity.creator)
            ? activity.creator[0]
            : activity.creator || null,
        participants: Array.isArray(activity.activity_participants)
            ? activity.activity_participants.map((participant) => ({
                ...participant,
                profile: Array.isArray(participant.profiles)
                    ? participant.profiles[0]
                    : participant.profiles || null,
            }))
            : [],
    }
}

function validateActivityInput(activityData) {
    if (!activityData?.trip_id) {
        throw new Error('Trip is required.')
    }

    if (!activityData?.created_by) {
        throw new Error('Creator is required.')
    }

    if (!activityData?.title?.trim()) {
        throw new Error('Title is required.')
    }

    if (!activityData?.activity_date) {
        throw new Error('Date is required.')
    }

    if (!activityData?.start_time) {
        throw new Error('Start time is required.')
    }

    if (!['planned', 'confirmed', 'done', 'cancelled'].includes(activityData.status)) {
        throw new Error('Invalid activity status.')
    }

    if (!['group', 'optional'].includes(activityData.activity_type)) {
        throw new Error('Invalid activity type.')
    }
}

function toTimeInput(value) {
    if (!value) return ''
    return String(value).slice(0, 5)
}

export function getActivityDashboardSummary(activities = [], currentUserId) {
    const now = new Date()

    const upcomingActivities = activities
        .filter((activity) => activity.status !== 'cancelled')
        .filter((activity) => {
            const activityDateTime = new Date(
                `${activity.activity_date}T${String(activity.start_time).slice(0, 5)}`
            )

            return activityDateTime >= now
        })
        .sort((a, b) => {
            const dateA = new Date(
                `${a.activity_date}T${String(a.start_time).slice(0, 5)}`
            )
            const dateB = new Date(
                `${b.activity_date}T${String(b.start_time).slice(0, 5)}`
            )

            return dateA - dateB
        })

    const userPlanActivities = upcomingActivities.filter((activity) => {
        if (activity.activity_type === 'group') return true

        return activity.participants.some(
            (participant) => participant.user_id === currentUserId
        )
    })

    return {
        nextActivity: userPlanActivities[0] || null,
        previewActivities: userPlanActivities.slice(1, 3),
        plannedForUserCount: userPlanActivities.length,
    }
}