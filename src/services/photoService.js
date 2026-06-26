import { supabase } from '../lib/supabaseClient'

const PHOTO_SELECT = `
    photo_id,
    trip_id,
    uploaded_by,
    caption,
    image_url,
    image_path,
    image_name,
    image_type,
    image_size,
    created_at,
    uploader:uploaded_by (
        id,
        full_name,
        email
    )
`

export async function getTripPhotos(tripId) {
    const { data, error } = await supabase
        .from('trip_photos')
        .select(PHOTO_SELECT)
        .eq('trip_id', tripId)
        .order('created_at', { ascending: false })

    if (error) throw error

    return (data || []).map(normalizePhoto)
}

export async function uploadTripPhotos({
    tripId,
    uploadedBy,
    caption,
    files,
}) {
    validateUploadInput({ tripId, uploadedBy, files })

    const uploadedPhotos = []

    for (const file of files) {
        validatePhotoFile(file)

        const sanitizedName = sanitizeFileName(file.name)
        const filePath = `${tripId}/${Date.now()}-${crypto.randomUUID()}-${sanitizedName}`

        const { error: uploadError } = await supabase.storage
            .from('trip-photos')
            .upload(filePath, file, {
                upsert: false,
            })

        if (uploadError) throw uploadError

        const {
            data: { publicUrl },
        } = supabase.storage.from('trip-photos').getPublicUrl(filePath)

        const { data, error } = await supabase
            .from('trip_photos')
            .insert([
                {
                    trip_id: tripId,
                    uploaded_by: uploadedBy,
                    caption: caption?.trim() || null,
                    image_url: publicUrl,
                    image_path: filePath,
                    image_name: file.name,
                    image_type: file.type || null,
                    image_size: file.size || null,
                },
            ])
            .select(PHOTO_SELECT)
            .single()

        if (error) {
            await supabase.storage.from('trip-photos').remove([filePath])
            throw error
        }

        uploadedPhotos.push(normalizePhoto(data))
    }

    return uploadedPhotos
}

export async function deleteTripPhoto(photo) {
    if (photo?.image_path) {
        const { error: storageError } = await supabase.storage
            .from('trip-photos')
            .remove([photo.image_path])

        if (storageError) throw storageError
    }

    const { error } = await supabase
        .from('trip_photos')
        .delete()
        .eq('photo_id', photo.photo_id)

    if (error) throw error
}

export async function updateTripPhoto(photoId, photoData) {
    const { data, error } = await supabase
        .from('trip_photos')
        .update({
            caption: photoData.caption?.trim() || null,
        })
        .eq('photo_id', photoId)
        .select(PHOTO_SELECT)
        .single()

    if (error) throw error

    return normalizePhoto(data)
}

export async function getSavedPhotoIds(userId) {
    if (!userId) return []

    const { data, error } = await supabase
        .from('saved_photos')
        .select('photo_id')
        .eq('user_id', userId)

    if (error) throw error

    return (data || []).map((item) => item.photo_id)
}

export async function savePhotoToMyPhotos(userId, photoId) {
    const { error } = await supabase
        .from('saved_photos')
        .upsert(
            [{ user_id: userId, photo_id: photoId }],
            { onConflict: 'user_id,photo_id' }
        )
    if (error) throw error
}
export async function removePhotoFromMyPhotos(userId, photoId) {
    const { error } = await supabase
        .from('saved_photos')
        .delete()
        .eq('user_id', userId)
        .eq('photo_id', photoId)
    if (error) throw error
}

export async function getMySavedPhotos(userId) {
    if (!userId) return []

    const { data, error } = await supabase
        .from('saved_photos')
        .select(`
            id,
            user_id,
            photo_id,
            saved_at,
            photo:photo_id (
                ${PHOTO_SELECT},
                trip:trip_id (
                    trip_id,
                    title,
                    destination
                )
            )
        `)
        .eq('user_id', userId)
        .order('saved_at', { ascending: false })

    if (error) throw error

    return (data || [])
        .map((item) => {
            const photo = Array.isArray(item.photo)
                ? item.photo[0]
                : item.photo || null

            if (!photo) return null

            return {
                ...normalizePhoto(photo),
                saved_id: item.id,
                saved_at: item.saved_at,
                trip: Array.isArray(photo.trip)
                    ? photo.trip[0]
                    : photo.trip || null,
            }
        })
        .filter(Boolean)
}

function normalizePhoto(photo) {
    return {
        ...photo,
        uploader: Array.isArray(photo.uploader)
            ? photo.uploader[0]
            : photo.uploader || null,
    }
}

function validateUploadInput({ tripId, uploadedBy, files }) {
    if (!tripId) throw new Error('Trip is required.')
    if (!uploadedBy) throw new Error('Current user is required.')
    if (!files || !files.length) throw new Error('At least one photo is required.')
}

function validatePhotoFile(file) {
    const acceptedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']

    if (!acceptedTypes.includes(file.type)) {
        throw new Error('Only JPG, PNG and WEBP photos are allowed.')
    }

    const maxSize = 8 * 1024 * 1024

    if (file.size > maxSize) {
        throw new Error('Each photo must be smaller than 8MB.')
    }
}

function sanitizeFileName(fileName) {
    return fileName.replace(/[^a-zA-Z0-9._-]/g, '-')
}