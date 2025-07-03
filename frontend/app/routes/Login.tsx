import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router'
import { useAppDispatch } from '~/store/hooks'
import { login } from '~/store/slices/authSlice'
import loginBg from '../assets/login-bg.jpg'
import loginSide from '../assets/login-side.png'

export default function LoginPage() {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [stayLoggedIn, setStayLoggedIn] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)
        setIsSubmitting(true)

        try {
            const action = await dispatch(login({ email, password }))
            // store token if returned
            if (action.payload?.token) localStorage.setItem('accessToken', action.payload.token)
            navigate('/Landing')
        } catch (err: any) {
            setError(err.message || 'Login failed')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div
            className="min-h-screen flex items-center justify-center bg-cover"
            style={{ backgroundImage: `url(${loginBg})` }}
        >
            <div className="bg-white rounded-lg shadow-lg flex w-full max-w-5xl overflow-hidden min-h-[600px]">
                {/* — Left: form panel — */}
                <div className="w-1/2 p-8">
                    <h2 className="text-3xl font-bold mb-4">Sign In</h2>
                    <p className="text-sm mb-6">
                        Don't have an account?{' '}
                        <Link to="/signup" className="text-blue-600 hover:underline">
                            Create new
                        </Link>
                    </p>

                    {error && (
                        <div className="mb-4 text-red-500 text-sm">{error}</div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <InputField
                            label="Email"
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                        />
                        <InputField
                            label="Password"
                            type="password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                        />

                        <div className="flex items-center justify-between text-sm">
                            <Checkbox
                                checked={stayLoggedIn}
                                onChange={e => setStayLoggedIn(e.target.checked)}
                                label="Stay logged in"
                            />
                            <Link
                                to="/forgot-password"
                                className="text-blue-600 hover:underline"
                            >
                                Forgot Password?
                            </Link>
                        </div>

                        <SubmitButton loading={isSubmitting}>Sign In</SubmitButton>
                    </form>
                </div>

                {/* — Right: image & overlay — */}
                <SidePanel
                    imageUrl={loginSide}
                    text={<>READY FOR YOUR<br />NEXT ADVENTURE?</>}
                />
            </div>
        </div>
    )
}


interface InputFieldProps {
    label: string
    type: React.HTMLInputTypeAttribute
    value: string
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
}

function InputField({ label, type, value, onChange }: InputFieldProps) {
    return (
        <label className="block">
            <span className="text-sm font-medium mb-1 block">{label}</span>
            <input
                type={type}
                value={value}
                onChange={onChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
        </label>
    )
}

interface CheckboxProps {
    checked: boolean
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
    label: string
}

function Checkbox({ checked, onChange, label }: CheckboxProps) {
    return (
        <label className="flex items-center">
            <input
                type="checkbox"
                checked={checked}
                onChange={onChange}
                className="mr-2"
            />
            <span className="text-sm">{label}</span>
        </label>
    )
}

interface SubmitButtonProps {
    loading: boolean
    children: React.ReactNode
}

function SubmitButton({ loading, children }: SubmitButtonProps) {
    return (
        <button
            type="submit"
            disabled={loading}
            className={`w-full py-2 rounded text-white transition ${loading
                    ? 'bg-gray-500 cursor-not-allowed'
                    : 'bg-black hover:bg-gray-800'
                }`}
        >
            {loading ? 'Signing in…' : children}
        </button>
    )
}

interface SidePanelProps {
    imageUrl: string
    text: React.ReactNode
}

function SidePanel({ imageUrl, text }: SidePanelProps) {
    return (
        <div className="w-1/2 min-h-[500px] relative overflow-hidden rounded-tr-lg rounded-br-lg">
            <img
                src={imageUrl}
                alt="Adventure"
                className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="relative z-10 flex items-center justify-center h-full p-4">
                <h3 className="text-black text-4xl font-bold text-center leading-tight drop-shadow-lg">
                    {text}
                </h3>
            </div>
        </div>
    )
}