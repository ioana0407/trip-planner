import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import PageHero from '../components/PageHero'
import DocumentCategoryTabs from '../components/documents/DocumentCategoryTabs'
import DocumentFormModal from '../components/documents/DocumentFormModal'
import DocumentList from '../components/documents/DocumentList'
import {
    deleteTripDocument,
    getTripDocuments,
} from '../services/documentService'
import { getTripById, getTripMembers } from '../services/tripService'
import { supabase } from '../lib/supabaseClient'
import '../styles/pages/documents-page.css'

function TripDocumentsPage() {
    const { id } = useParams()
    const navigate = useNavigate()

    const [documents, setDocuments] = useState([])
    const [trip, setTrip] = useState(null)
    const [members, setMembers] = useState([])
    const [category, setCategory] = useState('all')
    const [showModal, setShowModal] = useState(false)
    const [editingDocument, setEditingDocument] = useState(null)
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    const loadDocumentsPage = async () => {
        const {
            data: { session },
        } = await supabase.auth.getSession()

        if (!session) {
            navigate('/', { replace: true })
            return
        }

        setUser(session.user)

        const [tripData, membersData, docs] = await Promise.all([
            getTripById(id),
            getTripMembers(id),
            getTripDocuments(id),
        ])

        setTrip(tripData)
        setMembers(membersData)
        setDocuments(docs)
    }

    useEffect(() => {
        const load = async () => {
            try {
                await loadDocumentsPage()
            } catch (error) {
                console.log(error)
            } finally {
                setLoading(false)
            }
        }

        load()
    }, [id, navigate])

    const filteredDocs =
        category === 'all'
            ? documents
            : documents.filter((doc) => doc.category === category)

    const openCreateModal = () => {
        setEditingDocument(null)
        setShowModal(true)
    }

    const openEditModal = (doc) => {
        setEditingDocument(doc)
        setShowModal(true)
    }

    const closeModal = () => {
        setShowModal(false)
        setEditingDocument(null)
    }

    const handleSavedDocument = (savedDocument) => {
        setDocuments((prev) => {
            const exists = prev.some(
                (doc) => doc.document_id === savedDocument.document_id
            )

            if (exists) {
                return prev.map((doc) =>
                    doc.document_id === savedDocument.document_id
                        ? savedDocument
                        : doc
                )
            }

            return [savedDocument, ...prev]
        })
    }

    const handleDelete = async (doc) => {
        const confirmed = window.confirm('Delete this document?')

        if (!confirmed) return

        try {
            await deleteTripDocument(doc)

            setDocuments((prev) =>
                prev.filter((item) => item.document_id !== doc.document_id)
            )
        } catch (error) {
            console.log(error)
        }
    }

    if (loading) {
        return (
            <AppLayout>
                <p className="muted">Loading documents...</p>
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
                eyebrow="Trip documents"
                title={trip.title}
                subtitle={`Keep bookings, tickets, IDs and transport files for ${trip.destination}.`}
                secondaryActionLabel="Back to trip"
                onSecondaryAction={() => navigate(`/trip/${id}`)}
                primaryActionLabel="Upload document"
                onPrimaryAction={openCreateModal}
            />

            <section className="page-section">
                <DocumentCategoryTabs
                    value={category}
                    onChange={setCategory}
                />

                <DocumentList
                    documents={filteredDocs}
                    currentUserId={user?.id}
                    isAdmin={trip?.created_by === user?.id}
                    onEdit={openEditModal}
                    onDelete={handleDelete}
                />
            </section>

            <DocumentFormModal
                isOpen={showModal}
                onClose={closeModal}
                tripId={id}
                currentUserId={user?.id}
                members={members}
                document={editingDocument}
                onSaved={handleSavedDocument}
            />
        </AppLayout>
    )
}

export default TripDocumentsPage