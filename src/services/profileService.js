import { supabase } from '../lib/supabaseClient'

export async function getProfileById(userId) {
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

    if (error) {
        throw error
    }

    return data
}

export async function getProfileByEmail(email) {
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', email)
        .single()

    if (error) {
        throw error
    }

    return data
}

export async function getProfilesByIds(ids) {
    if (!ids || ids.length === 0) {
        return []
    }

    const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', ids)

    if (error) {
        throw error
    }

    return data || []
}

export async function updateProfile(userId, updatedData) {
    const { data, error } = await supabase
        .from('profiles')
        .update(updatedData)
        .eq('id', userId)
        .select()
        .single()

    if (error) {
        throw error
    }

    return data
}