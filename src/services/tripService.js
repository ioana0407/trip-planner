import { supabase } from '../lib/supabaseClient'

const TRIP_MEMBER_PROFILE_SELECT = `
    id,
    role,
    joined_at,
    user_id,
    profiles (
        id,
        full_name,
        email
    )
`


export async function getUserTrips(userId) {
    const { data: memberRows, error: memberError } = await supabase
        .from('trip_members')
        .select('trip_id')
        .eq('user_id', userId)
    if (memberError) {
        throw memberError
    }
    const tripIds = memberRows?.map((row) => row.trip_id) || []
    if (tripIds.length === 0) {
        return []
    }
    const { data, error } = await supabase
        .from('trips')
        .select('*')
        .in('trip_id', tripIds)
        .order('created_at', { ascending: false })
    if (error) {
        throw error
    }
    return data || []
}

export async function getTripById(tripId) {
    const { data, error } = await supabase
        .from('trips')
        .select('*')
        .eq('trip_id', tripId)
        .single()

    if (error) {
        throw error
    }

    return data
}

export async function getTripMembers(tripId) {
    const { data, error } = await supabase
        .from('trip_members')
        .select(TRIP_MEMBER_PROFILE_SELECT)
        .eq('trip_id', tripId)

    if (error) {
        throw error
    }

    return data || []
}


export async function createTrip(tripData) {
    const { data, error } = await supabase
        .from('trips')
        .insert([tripData])
        .select()
        .single()

    if (error) {
        throw error
    }

    return data
}

export async function updateTrip(tripId, updatedData) {
    const { data, error } = await supabase
        .from('trips')
        .update(updatedData)
        .eq('trip_id', tripId)
        .select()
        .single()

    if (error) {
        throw error
    }

    return data
}

export async function deleteTrip(tripId) {
    const { error } = await supabase
        .from('trips')
        .delete()
        .eq('trip_id', tripId)

    if (error) {
        throw error
    }
}


export async function addTripMember(memberData) {
    const { data, error } = await supabase
        .from('trip_members')
        .insert([memberData])
        .select()
        .single()

    if (error) {
        throw error
    }

    return data
}

export async function removeTripMember(memberId) {
    const { error } = await supabase
        .from('trip_members')
        .delete()
        .eq('id', memberId)

    if (error) {
        throw error
    }
}