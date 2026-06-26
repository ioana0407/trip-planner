import { useEffect, useMemo, useState } from 'react'
import AppLayout from '../components/layout/AppLayout'
import DocumentList from '../components/documents/DocumentList'
import PageHero from '../components/PageHero'
import { getMyDocuments } from '../services/documentService'
import { supabase } from '../lib/supabaseClient'
import '../styles/pages/documents-page.css'
import '../styles/pages/library-page.css'

function MyDocumentsPage() {
    const [documents, setDocuments] = useState([])
    const [user, setUser] = useState(null)
    const [tripFilter, setTripFilter] = useState('all')
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const load = async () => {
            try {
                const {
                    data: { session },
                } = await supabase.auth.getSession()

                if (!session) return

                setUser(session.user)

                const docs = await getMyDocuments(session.user.id)
                setDocuments(docs)
            } catch (error) {
                console.log(error)
            } finally {
                setLoading(false)
            }
        }

        load()
    }, [])

    const trips = useMemo(() => {
        const map = new Map()

        documents.forEach((doc) => {
            if (doc.trip?.trip_id) {
                map.set(doc.trip.trip_id, doc.trip)
            }
        })

        return Array.from(map.values())
    }, [documents])

    const filteredDocuments = useMemo(() => {
        if (tripFilter === 'all') return documents

        return documents.filter((doc) => doc.trip_id === tripFilter)
    }, [documents, tripFilter])

    if (loading) {
        return (
            <AppLayout>
                <p className="muted">Loading documents...</p>
            </AppLayout>
        )
    }

    return (
        <AppLayout>
            <PageHero
                eyebrow="Personal library"
                title="My Documents"
                subtitle="Access documents assigned to you and shared files from your trips."
            />

            <section className="page-section">
                <div className="library-toolbar">
                    <div>
                        <h2 className="section-title-text">Documents</h2>
                        <p className="page-subtitle-text">
                            {filteredDocuments.length} document
                            {filteredDocuments.length === 1 ? '' : 's'}
                        </p>
                    </div>

                    <label className="library-filter">
                        <span>Trip</span>
                        <select
                            className="input"
                            value={tripFilter}
                            onChange={(event) => setTripFilter(event.target.value)}
                        >
                            <option value="all">All trips</option>
                            {trips.map((trip) => (
                                <option key={trip.trip_id} value={trip.trip_id}>
                                    {trip.title}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>

                <DocumentList
                    documents={filteredDocuments}
                    currentUserId={user?.id}
                    isAdmin={false}
                    onEdit={() => { }}
                    onDelete={() => { }}
                    hideManageActions
                />
            </section>
        </AppLayout>
    )
}

export default MyDocumentsPage