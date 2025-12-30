'use client'

import { Music, Disc3, Mic, User, LogOut, LogIn } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useState } from 'react'
import LoginModal from './LoginModal'
import RegisterModal from './RegisterModal'

type ViewMode = 'player' | 'dj' | 'creator'

type SidebarProps = {
  currentView: ViewMode
  onViewChange: (view: ViewMode) => void
}

export default function Sidebar({ currentView, onViewChange }: SidebarProps) {
  const { user, isAuthenticated, login, register, logout } = useAuth()
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [showRegisterModal, setShowRegisterModal] = useState(false)

  const menuItems = [
    { id: 'player' as ViewMode, icon: Music, label: 'Player' },
    { id: 'dj' as ViewMode, icon: Disc3, label: 'DJ Mix' },
    { id: 'creator' as ViewMode, icon: Mic, label: 'Creator' },
  ]

  return (
    <>
      <aside className="w-64 bg-black/60 backdrop-blur-sm border-r border-gray-800 flex flex-col">
        <div className="p-4 border-b border-gray-800">
          <h2 className="text-lg font-semibold text-purple-400">My Personal DJ</h2>
          {isAuthenticated && user && (
            <p className="text-xs text-gray-500 mt-1">@{user.username}</p>
          )}
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                currentView === item.id
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-800/50 hover:bg-gray-700/50 text-gray-300'
              }`}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        
        <div className="p-4 border-t border-gray-800">
          {isAuthenticated ? (
            <div className="space-y-2">
              <div className="flex items-center gap-3 px-2 py-2 text-gray-300 text-sm">
                <User size={18} />
                <span className="truncate">{user?.email}</span>
              </div>
              <button
                onClick={logout}
                className="w-full flex items-center gap-3 px-4 py-2 rounded-lg bg-gray-800/50 hover:bg-gray-700/50 transition-colors text-sm text-gray-300"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowLoginModal(true)}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium hover:from-purple-700 hover:to-pink-700 transition-all"
            >
              <LogIn size={18} />
              <span>Login / Register</span>
            </button>
          )}
          <div className="mt-4 text-xs text-gray-500 space-y-1">
            <p>My Personal DJ v0.1.0</p>
          </div>
        </div>
      </aside>

      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLogin={login}
        onSwitchToRegister={() => {
          setShowLoginModal(false)
          setShowRegisterModal(true)
        }}
      />

      <RegisterModal
        isOpen={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        onRegister={register}
        onSwitchToLogin={() => {
          setShowRegisterModal(false)
          setShowLoginModal(true)
        }}
      />
    </>
  )
}
