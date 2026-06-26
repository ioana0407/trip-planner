import { useEffect, useState } from 'react'
import { uploadTripPhotos } from '../../services/photoService'

const INITIAL_FORM = {
    caption: '',
}

function PhotoUploadModal({
    isOpen,
    onClose,
    tripId,
    currentUserId,
    onUploaded,
}) {
    const [form, setForm] = useState(INITIAL_FORM)
    const [files, setFiles] = useState([])
    const [loading, setLoading] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')

    useEffect(() => {
        if (isOpen) {
            setForm(INITIAL_FORM)
            setFiles([])
            setErrorMessage('')
        }
    }, [isOpen])

    if (!isOpen) return null

    const handleSubmit = async (event) => {
        event.preventDefault()
        setErrorMessage('')

        try {
            setLoading(true)

            const uploadedPhotos = await uploadTripPhotos({
                tripId,
                uploadedBy: currentUserId,
                caption: form.caption,
                files,
            })

            onUploaded(uploadedPhotos)
            onClose()
        } catch (error) {
            console.log(error)
            setErrorMessage(error.message || 'Could not upload photos.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="modal-backdrop">
            <div className="modal-card">
                <div className="modal-header">
                    <div>
                        <h2 className="modal-title">Upload photos</h2>
                        <p className="page-subtitle-text">
                            Add photos to the shared trip album.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="icon-btn icon-btn-sm icon-btn-glass"
                        onClick={onClose}
                    >
                        ×
                    </button>
                </div>

                {errorMessage ? (
                    <p className="message message-error">{errorMessage}</p>
                ) : null}

                <form className="form" onSubmit={handleSubmit}>
                    <label className="field">
                        <span className="field-label">Photos</span>
                        <input
                            className="input"
                            type="file"
                            accept="image/jpeg,image/jpg,image/png,image/webp"
                            multiple
                            onChange={(event) =>
                                setFiles(Array.from(event.target.files || []))
                            }
                            required
                        />
                    </label>

                    {files.length > 0 ? (
                        <p className="photo-upload-count">
                            {files.length} photo{files.length === 1 ? '' : 's'} selected
                        </p>
                    ) : null}

                    <label className="field">
                        <span className="field-label">Caption</span>
                        <textarea
                            className="textarea"
                            value={form.caption}
                            onChange={(event) =>
                                setForm((prev) => ({
                                    ...prev,
                                    caption: event.target.value,
                                }))
                            }
                            placeholder="Optional caption for these photos"
                        />
                    </label>

                    <div className="photos-modal-actions">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading}
                        >
                            {loading ? 'Uploading...' : 'Upload photos'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default PhotoUploadModal