import React, { useState } from 'react'
import { useAppDispatch } from '~/store/hooks'
import { signUp } from '~/store/slices/authSlice'
import { useNavigate, Link } from 'react-router'
import loginBg from '../assets/login-bg.jpg'
import loginSide from '../assets/login-side.png'

export default function Signup() {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmedPassword, setConfirmedPassword] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [username, setUsername] = useState('')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (password !== confirmedPassword) {
            setError('Passwords do not match')
            return
        }
        setError(null)
        setIsSubmitting(true)
        try {
            const action = await dispatch(signUp({ name, username, email, password }))
            //TODO don't save to local storage
            // localStorage.setItem('accessToken', action.payload.token)
            navigate('/')
        } catch (err: any) {
            setError(err.message || 'Signup failed')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-cover" style={{ backgroundImage: `url(${loginBg})` }}>
            <div className="bg-white rounded-lg shadow-lg flex w-full max-w-5xl overflow-hidden min-h-[600px]">
                <div className="w-1/2 p-8">
                    <h2 className="text-3xl font-bold mb-4">Sign Up</h2>
                    <p className="text-sm mb-6">
                        Already have an account?{' '}
                        <Link to="/login" className="text-blue-600 hover:underline">Log in</Link>
                    </p>

                    {error && <div className="mb-4 text-red-500 text-sm">{error}</div>}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <InputField label="Username" type="text" value={username} onChange={e => setUsername(e.target.value)} />
                        <InputField label="Name" type="text" value={name} onChange={e => setName(e.target.value)} />
                        <InputField label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
                        <InputField label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
                        <InputField label="Confirm Password" type="password" value={confirmedPassword} onChange={e => setConfirmedPassword(e.target.value)} />

                        <SubmitButton loading={isSubmitting}>Sign Up</SubmitButton>
                    </form>
                </div>

                <SidePanel imageUrl={loginSide} text={<>JOIN YOUR<br />NEXT ADVENTURE</>} />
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
            {loading ? 'Signing up…' : children}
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