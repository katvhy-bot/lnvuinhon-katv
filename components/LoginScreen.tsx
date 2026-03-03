import React, { useState, FormEvent } from 'react';

interface LoginScreenProps {
    onLogin: (name: string) => void;
}

const SunIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="25" fill="#FFD700"/>
        <line x1="50" y1="10" x2="50" y2="20" stroke="#FFD700" strokeWidth="4" strokeLinecap="round"/>
        <line x1="50" y1="80" x2="50" y2="90" stroke="#FFD700" strokeWidth="4" strokeLinecap="round"/>
        <line x1="10" y1="50" x2="20" y2="50" stroke="#FFD700" strokeWidth="4" strokeLinecap="round"/>
        <line x1="80" y1="50" x2="90" y2="50" stroke="#FFD700" strokeWidth="4" strokeLinecap="round"/>
        <line x1="21.7" y1="21.7" x2="28.8" y2="28.8" stroke="#FFD700" strokeWidth="4" strokeLinecap="round"/>
        <line x1="71.2" y1="71.2" x2="78.3" y2="78.3" stroke="#FFD700" strokeWidth="4" strokeLinecap="round"/>
        <line x1="21.7" y1="78.3" x2="28.8" y2="71.2" stroke="#FFD700" strokeWidth="4" strokeLinecap="round"/>
        <line x1="71.2" y1="28.8" x2="78.3" y2="21.7" stroke="#FFD700" strokeWidth="4" strokeLinecap="round"/>
    </svg>
)

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
    const [name, setName] = useState('');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (name.trim()) {
            onLogin(name.trim());
        }
    };

    return (
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 text-center animate-fade-in">
            <SunIcon className="w-24 h-24 mx-auto text-yellow-400 -mt-20 mb-4" />
            <h2 className="text-3xl font-extrabold text-sky-800">Chào mừng em!</h2>
            <p className="text-slate-600 mt-2 font-semibold">Hãy nhập tên để bắt đầu và lưu điểm nhé.</p>
            <form onSubmit={handleSubmit} className="mt-8 flex flex-col items-center gap-4">
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tên của em"
                    className="w-full max-w-sm px-5 py-3 text-lg border-2 border-slate-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
                    autoFocus
                    maxLength={20}
                />
                <button
                    type="submit"
                    disabled={!name.trim()}
                    className="w-full max-w-sm py-4 px-6 bg-sky-600 text-white font-bold text-lg rounded-xl shadow-lg hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-all transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:scale-100"
                >
                    Bắt đầu
                </button>
            </form>
        </div>
    );
};

export default LoginScreen;