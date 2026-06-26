import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { FileText, House, Images, LogOut, Wallet } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { getProfileById } from '../../services/profileService'

function getInitials(name) {
    if (!name) return 'U'

    const parts = name.trim().split(' ').filter(Boolean)

    if (parts.length === 1) {
        return parts[0][0].toUpperCase()
    }

    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function Sidebar() {
    const navigate = useNavigate()
    const [profile, setProfile] = useState(null)

    useEffect(() => {
        const loadProfile = async () => {
            const {
                data: { session },
            } = await supabase.auth.getSession()

            if (!session) return

            try {
                const profileData = await getProfileById(session.user.id)
                setProfile(profileData)
            } catch (error) {
                console.log(error)
            }
        }

        loadProfile()
    }, [navigate])

    const handleLogout = async () => {
        await supabase.auth.signOut()
        navigate('/', { replace: true })
    }

    return (
        <aside className="sidebar">
            <div className="sidebar-inner">
                <NavLink
                    to="/profile"
                    end
                    className={({ isActive }) =>
                        `sidebar-brand${isActive ? ' active' : ''}`
                    }
                >
                    <div className="sidebar-brand-mark sidebar-avatar-mark">
                        {getInitials(profile?.full_name)}
                    </div>
                    <div className="sidebar-brand-text">Profile</div>
                </NavLink>

                <div className="sidebar-section">
                    <div className="sidebar-label">Navigation</div>

                    <NavLink
                        to="/home"
                        className={({ isActive }) =>
                            `sidebar-link${isActive ? ' active' : ''}`
                        }
                    >
                        <div className="sidebar-icon">
                            <House size={18} strokeWidth={2.2} />
                        </div>
                        <span className="sidebar-text">Home</span>
                    </NavLink>
                </div>

                <NavLink
                    to="/expenses"
                    className={({ isActive }) =>
                        `sidebar-link${isActive ? ' active' : ''}`
                    }
                >
                    <div className="sidebar-icon">
                        <Wallet size={18} strokeWidth={2.2} />
                    </div>
                    <span className="sidebar-text">Expenses</span>
                </NavLink>

                <NavLink
                    to="/documents"
                    className={({ isActive }) =>
                        `sidebar-link${isActive ? ' active' : ''}`
                    }
                >
                    <div className="sidebar-icon">
                        <FileText size={18} strokeWidth={2.2} />
                    </div>
                    <span className="sidebar-text">Documents</span>
                </NavLink>

                <NavLink
                    to="/photos"
                    className={({ isActive }) =>
                        `sidebar-link${isActive ? ' active' : ''}`
                    }
                >
                    <div className="sidebar-icon">
                        <Images size={18} strokeWidth={2.2} />
                    </div>
                    <span className="sidebar-text">Photos</span>
                </NavLink>

                <div className="sidebar-bottom">
                    <button
                        type="button"
                        className="sidebar-link sidebar-logout"
                        onClick={handleLogout}
                    >
                        <div className="sidebar-icon">
                            <LogOut size={18} strokeWidth={2.2} />
                        </div>
                        <span className="sidebar-text">Log out</span>
                    </button>
                </div>
            </div>
        </aside>
    )
}

export default Sidebar