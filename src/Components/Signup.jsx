import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { DumbbellIcon, UserCheckIcon } from './Icons';

const Signup = () => {
    const [store, setStore] = useState({
        name: "",
        email: "",
        password: "",
        phone: ""
    });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleInput = (event) => {
        let { name, value } = event.target;
        setStore(prev => ({ ...prev, [name]: value }));
    }

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);
        try {
            const send = await fetch(`/api/users/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(store)
            });

            const jsonData = await send.json();
            if (send.ok) {
                localStorage.setItem('user', JSON.stringify(jsonData));
                window.location.href = "/";
            } else {
                alert(jsonData.message || "Registration failed");
            }
        } catch (error) {
            alert("Something went wrong!");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)', padding: '2rem' }}>
            <div className="glass w-full max-w-md rounded-2xl p-8 space-y-8">
                <div className="text-center">
                    <div style={{ width: 64, height: 64, borderRadius: '1rem', margin: '0 auto 1rem', background: 'var(--amber-glow)', border: '1px solid rgba(245,158,11,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--amber)' }}>
                        <DumbbellIcon size={30} />
                    </div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-primary)', margin: '0 0 0.35rem', letterSpacing: '-0.02em' }}>Join the Tribe</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: 0 }}>Start your fitness journey with us</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <InputField 
                        label="Full Name" 
                        name="name" 
                        placeholder="John Doe" 
                        onChange={handleInput} 
                    />
                    <InputField 
                        label="Email Address" 
                        name="email" 
                        type="email" 
                        placeholder="john@example.com" 
                        onChange={handleInput} 
                    />
                    <InputField 
                        label="Phone Number" 
                        name="phone" 
                        type="tel" 
                        placeholder="+1 234 567 890" 
                        onChange={handleInput} 
                    />
                    <InputField 
                        label="Create Password" 
                        name="password" 
                        type="password" 
                        placeholder="••••••••" 
                        onChange={handleInput} 
                    />

                    <button
                        disabled={loading}
                        className="w-full btn-primary flex items-center justify-center gap-2 mt-6"
                    >
                        {loading ? "Creating account..." : <><UserCheckIcon size={15} /> Create Account</>}
                    </button>
                </form>

                <p style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                    Already have an account?{" "}
                    <Link to="/login" style={{ fontWeight: 700, color: 'var(--amber)', textDecoration: 'none' }}>
                        Sign In
                    </Link>
                </p>
            </div>
        </div>
    )
}

const InputField = ({ label, name, type = "text", placeholder, onChange }) => (
    <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>{label}</label>
        <input
            type={type}
            name={name}
            required
            onChange={onChange}
            className="form-input"
            placeholder={placeholder}
        />
    </div>
);

export default Signup;