import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    ArrowRight,
    Compass,
    MapPinned,
    Receipt,
    Users,
    BarChart3,
    Sparkles,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import '../styles/pages/welcome-page.css'

function WelcomePage() {
    const navigate = useNavigate()

    const [activeTab, setActiveTab] = useState('login')
    const [loading, setLoading] = useState(false)
    const [checkingSession, setCheckingSession] = useState(true)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const [loginForm, setLoginForm] = useState({
        email: '',
        password: '',
    })

    const [registerForm, setRegisterForm] = useState({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
    })

    const featureList = useMemo(
        () => [
            {
                icon: <MapPinned size={20} />,
                title: 'Plan trips in one place',
                text: 'Keep destinations, dates and trip details organized without jumping between apps.',
            },
            {
                icon: <Receipt size={20} />,
                title: 'Track shared expenses',
                text: 'Split costs, monitor spending and build useful statistics for every trip.',
            },
            {
                icon: <Users size={20} />,
                title: 'Manage members easily',
                text: 'Invite people, assign roles and keep the whole group synced.',
            },
            {
                icon: <BarChart3 size={20} />,
                title: 'See trip insights',
                text: 'View summaries, activity history and visual stats that make the app feel complete.',
            },
        ],
        []
    )

    useEffect(() => {
        let isMounted = true

        const checkSession = async () => {
            const {
                data: { session },
            } = await supabase.auth.getSession()

            if (!isMounted) return

            if (session) {
                navigate('/home', { replace: true })
                return
            }

            setCheckingSession(false)
        }

        checkSession()

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session) {
                navigate('/home', { replace: true })
            }
        })

        return () => {
            isMounted = false
            subscription.unsubscribe()
        }
    }, [navigate])

    const handleLoginChange = (e) => {
        const { name, value } = e.target
        setLoginForm((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleRegisterChange = (e) => {
        const { name, value } = e.target
        setRegisterForm((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleLogin = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')
        setLoading(true)

        try {
            const { error } = await supabase.auth.signInWithPassword({
                email: loginForm.email,
                password: loginForm.password,
            })

            if (error) throw error

            navigate('/home', { replace: true })
        } catch (err) {
            setError(err.message || 'Login failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    const handleRegister = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')

        if (
            !registerForm.fullName.trim() ||
            !registerForm.email.trim() ||
            !registerForm.password.trim() ||
            !registerForm.confirmPassword.trim()
        ) {
            setError('Please fill in all fields.')
            return
        }

        if (registerForm.password.length < 6) {
            setError('Password must have at least 6 characters.')
            return
        }

        if (registerForm.password !== registerForm.confirmPassword) {
            setError('Passwords do not match.')
            return
        }

        setLoading(true)

        try {
            const { data, error } = await supabase.auth.signUp({
                email: registerForm.email,
                password: registerForm.password,
                options: {
                    data: {
                        full_name: registerForm.fullName,
                    },
                },
            })

            if (error) throw error

            if (data?.user && !data?.session) {
                setSuccess(
                    'Account created successfully. Please check your email to confirm your account.'
                )
            } else {
                setSuccess('Account created successfully.')
                navigate('/home', { replace: true })
            }

            setRegisterForm({
                fullName: '',
                email: '',
                password: '',
                confirmPassword: '',
            })
        } catch (err) {
            setError(err.message || 'Register failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    if (checkingSession) {
        return (
            <div className="welcome-page welcome-loading-screen">
                <div className="welcome-loading-box">
                    <Sparkles size={22} />
                    <p>Preparing your travel space...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="welcome-page">
            <div className="welcome-background-glow welcome-background-glow-1" />
            <div className="welcome-background-glow welcome-background-glow-2" />

            <section className="welcome-hero">
                <div className="welcome-hero-left">
                    <div className="welcome-badge">
                        <Compass size={16} />
                        <span>TRIPSYNC</span>
                    </div>

                    <h1 className="welcome-heading">
                        Organize group trips
                        <br />
                        beautifully and simply
                    </h1>

                    <p className="welcome-subtitle">
                        Plan trips, manage members and track shared expenses in one clean, elegant workspace.
                    </p>

                    <div className="welcome-cta-row">
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => setActiveTab('register')}
                        >
                            Create account
                            <ArrowRight size={18} />
                        </button>

                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => setActiveTab('login')}
                        >
                            I already have an account
                        </button>
                    </div>

                    <div className="welcome-feature-grid">
                        {featureList.map((feature) => (
                            <article
                                key={feature.title}
                                className="welcome-feature-card card hover-lift"
                            >
                                <div className="welcome-feature-icon">
                                    {feature.icon}
                                </div>

                                <div className="welcome-feature-body">
                                    <h3>{feature.title}</h3>
                                    <p>{feature.text}</p>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>

                <div className="welcome-hero-right">
                    <div className="welcome-auth-card surface-dark">
                        <div className="welcome-auth-top">
                            <h2>Welcome</h2>
                            <p>
                                Access your trips or create a new account in a
                                few seconds.
                            </p>
                        </div>

                        <div className="welcome-auth-tabs">
                            <button
                                type="button"
                                className={
                                    activeTab === 'login'
                                        ? 'welcome-auth-tab hover-soft active'
                                        : 'welcome-auth-tab hover-soft'
                                }
                                onClick={() => {
                                    setActiveTab('login')
                                    setError('')
                                    setSuccess('')
                                }}
                            >
                                Log in
                            </button>

                            <button
                                type="button"
                                className={
                                    activeTab === 'register'
                                        ? 'welcome-auth-tab hover-soft active'
                                        : 'welcome-auth-tab hover-soft'
                                }
                                onClick={() => {
                                    setActiveTab('register')
                                    setError('')
                                    setSuccess('')
                                }}
                            >
                                Register
                            </button>
                        </div>

                        {error ? (
                            <div className="message message-error">
                                {error}
                            </div>
                        ) : null}

                        {success ? (
                            <div className="message message-success">
                                {success}
                            </div>
                        ) : null}

                        {activeTab === 'login' ? (
                            <form
                                className="form welcome-auth-form"
                                onSubmit={handleLogin}
                            >
                                <div className="field">
                                    <label
                                        htmlFor="login-email"
                                        className="field-label field-label-card"
                                    >
                                        Email
                                    </label>
                                    <input
                                        id="login-email"
                                        type="email"
                                        name="email"
                                        placeholder="you@example.com"
                                        value={loginForm.email}
                                        onChange={handleLoginChange}
                                        className="input"
                                        required
                                    />
                                </div>

                                <div className="field">
                                    <label
                                        htmlFor="login-password"
                                        className="field-label field-label-card"
                                    >
                                        Password
                                    </label>
                                    <input
                                        id="login-password"
                                        type="password"
                                        name="password"
                                        placeholder="Your password"
                                        value={loginForm.password}
                                        onChange={handleLoginChange}
                                        className="input"
                                        required
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={loading}
                                >
                                    {loading ? 'Signing in...' : 'Log in'}
                                </button>
                            </form>
                        ) : (
                            <form
                                className="form welcome-auth-form"
                                onSubmit={handleRegister}
                            >
                                <div className="field">
                                    <label
                                        htmlFor="register-fullName"
                                        className="field-label field-label-card"
                                    >
                                        Full name
                                    </label>
                                    <input
                                        id="register-fullName"
                                        type="text"
                                        name="fullName"
                                        placeholder="Your full name"
                                        value={registerForm.fullName}
                                        onChange={handleRegisterChange}
                                        className="input"
                                        required
                                    />
                                </div>

                                <div className="field">
                                    <label
                                        htmlFor="register-email"
                                        className="field-label field-label-card"
                                    >
                                        Email
                                    </label>
                                    <input
                                        id="register-email"
                                        type="email"
                                        name="email"
                                        placeholder="you@example.com"
                                        value={registerForm.email}
                                        onChange={handleRegisterChange}
                                        className="input"
                                        required
                                    />
                                </div>

                                <div className="field">
                                    <label
                                        htmlFor="register-password"
                                        className="field-label field-label-card"
                                    >
                                        Password
                                    </label>
                                    <input
                                        id="register-password"
                                        type="password"
                                        name="password"
                                        placeholder="At least 6 characters"
                                        value={registerForm.password}
                                        onChange={handleRegisterChange}
                                        className="input"
                                        required
                                    />
                                </div>

                                <div className="field">
                                    <label
                                        htmlFor="register-confirmPassword"
                                        className="field-label field-label-card"
                                    >
                                        Confirm password
                                    </label>
                                    <input
                                        id="register-confirmPassword"
                                        type="password"
                                        name="confirmPassword"
                                        placeholder="Repeat password"
                                        value={registerForm.confirmPassword}
                                        onChange={handleRegisterChange}
                                        className="input"
                                        required
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={loading}
                                >
                                    {loading
                                        ? 'Creating account...'
                                        : 'Create account'}
                                </button>
                            </form>
                        )}

                        <div className="welcome-auth-footer">
                            <span>
                                {activeTab === 'login'
                                    ? "Don't have an account?"
                                    : 'Already have an account?'}
                            </span>

                            <button
                                type="button"
                                className="btn btn-ghost"
                                onClick={() => {
                                    setActiveTab(
                                        activeTab === 'login'
                                            ? 'register'
                                            : 'login'
                                    )
                                    setError('')
                                    setSuccess('')
                                }}
                            >
                                {activeTab === 'login'
                                    ? 'Register now'
                                    : 'Log in instead'}
                            </button>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}

export default WelcomePage