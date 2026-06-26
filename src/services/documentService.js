import { supabase } from '../lib/supabaseClient'

const DOCUMENT_SELECT = `
    document_id,
    trip_id,
    uploaded_by,
    assigned_to,
    title,
    category,
    notes,
    file_url,
    file_path,
    file_name,
    file_type,
    file_size,
    created_at,
    uploader:uploaded_by (
        id,
        full_name,
        email
    ),
    assigned_profile:assigned_to (
        id,
        full_name,
        email
    )
`

export async function getTripDocuments(tripId) {
    const { data, error } = await supabase
        .from('trip_documents')
        .select(DOCUMENT_SELECT)
        .eq('trip_id', tripId)
        .order('created_at', { ascending: false })

    if (error) throw error

    return (data || []).map(normalizeDocument)
}

export async function uploadTripDocument({
    tripId,
    uploadedBy,
    title,
    category,
    notes,
    assignedTo,
    file,
}) {
    validateDocumentInput({ tripId, uploadedBy, title, category, file })

    const sanitizedName = sanitizeFileName(file.name)
    const filePath = `${tripId}/${Date.now()}-${sanitizedName}`
    const { error: uploadError } = await supabase.storage
        .from('trip-documents')
        .upload(filePath, file, {
            upsert: false,
        })
    if (uploadError) throw uploadError
    const {
        data: { publicUrl },
    } = supabase.storage.from('trip-documents').getPublicUrl(filePath)
    const { data, error } = await supabase
        .from('trip_documents')
        .insert([
            {
                trip_id: tripId,
                uploaded_by: uploadedBy,
                assigned_to: assignedTo || null,
                title: title.trim(),
                category,
                notes: notes?.trim() || null,
                file_url: publicUrl,
                file_path: filePath,
                file_name: file.name,
                file_type: file.type || null,
                file_size: file.size || null,
            },
        ])
        .select(DOCUMENT_SELECT)
        .single()

    if (error) {
        await supabase.storage.from('trip-documents').remove([filePath])
        throw error
    }

    return normalizeDocument(data)
}

export async function deleteTripDocument(document) {
    if (document?.file_path) {
        const { error: storageError } = await supabase.storage
            .from('trip-documents')
            .remove([document.file_path])

        if (storageError) throw storageError
    }

    const { error } = await supabase
        .from('trip_documents')
        .delete()
        .eq('document_id', document.document_id)

    if (error) throw error
}

export async function updateTripDocument(documentId, documentData) {
    if (!documentId) {
        throw new Error('Document is required.')
    }

    if (!documentData?.title?.trim()) {
        throw new Error('Title is required.')
    }

    const { data, error } = await supabase
        .from('trip_documents')
        .update({
            title: documentData.title.trim(),
            category: documentData.category,
            notes: documentData.notes?.trim() || null,
            assigned_to: documentData.assignedTo || null,
        })
        .eq('document_id', documentId)
        .select(DOCUMENT_SELECT)
        .single()

    if (error) throw error

    return normalizeDocument(data)
}

export async function getMyDocuments(userId) {
    if (!userId) return []

    const { data: memberRows, error: memberError } = await supabase
        .from('trip_members')
        .select('trip_id')
        .eq('user_id', userId)

    if (memberError) throw memberError

    const tripIds = memberRows?.map((row) => row.trip_id) || []

    if (!tripIds.length) return []

    const { data, error } = await supabase
        .from('trip_documents')
        .select(`
            ${DOCUMENT_SELECT},
            trip:trip_id (
                trip_id,
                title,
                destination
            )
        `)
        .in('trip_id', tripIds)
        .or(`assigned_to.eq.${userId},assigned_to.is.null`)
        .order('created_at', { ascending: false })

    if (error) throw error

    return (data || []).map((document) => ({
        ...normalizeDocument(document),
        trip: Array.isArray(document.trip)
            ? document.trip[0]
            : document.trip || null,
    }))
}

export function getDocumentCategories() {
    return [
        { value: 'all', label: 'All files' },
        { value: 'booking', label: 'Bookings' },
        { value: 'ticket', label: 'Tickets' },
        { value: 'id', label: 'IDs' },
        { value: 'transport', label: 'Transport' },
        { value: 'other', label: 'Other' },
    ]
}

function normalizeDocument(document) {
    return {
        ...document,
        uploader: Array.isArray(document.uploader)
            ? document.uploader[0]
            : document.uploader || null,
        assignedProfile: Array.isArray(document.assigned_profile)
            ? document.assigned_profile[0]
            : document.assigned_profile || null,
    }
}

function validateDocumentInput({ tripId, uploadedBy, title, category, file }) {
    if (!tripId) throw new Error('Trip is required.')
    if (!uploadedBy) throw new Error('Current user is required.')
    if (!title?.trim()) throw new Error('Title is required.')
    if (!category) throw new Error('Category is required.')
    if (!file) throw new Error('File is required.')

    const maxSize = 10 * 1024 * 1024

    if (file.size > maxSize) {
        throw new Error('File must be smaller than 10MB.')
    }
}

function sanitizeFileName(fileName) {
    return fileName.replace(/[^a-zA-Z0-9._-]/g, '-')
}