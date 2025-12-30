'use client'

import { useState } from 'react'
import MediaPlayer from '@/components/MediaPlayer'
import DJControls from '@/components/DJControls'
import MusicCreator from '@/components/MusicCreator'
import Sidebar from '@/components/Sidebar'
import { Music, Disc3, Mic } from 'lucide-react'

type ViewMode = 'player' | 'dj' | 'creator'

export default function Home() {
  const [currentView, setCurrentView] = useState<ViewMode>('player')

  return (
    <main className="flex h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-black/40 backdrop-blur-sm border-b border-gray-800 p-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text text-transparent">
              My Personal DJ
            </h1>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentView('player')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                  currentView === 'player'
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                <Music size={20} />
                Player
              </button>
              <button
                onClick={() => setCurrentView('dj')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                  currentView === 'dj'
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                <Disc3 size={20} />
                DJ Mode
              </button>
              <button
                onClick={() => setCurrentView('creator')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                  currentView === 'creator'
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                <Mic size={20} />
                Create
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 overflow-auto p-6">
          {currentView === 'player' && <MediaPlayer />}
          {currentView === 'dj' && <DJControls />}
          {currentView === 'creator' && <MusicCreator />}
        </div>
      </div>
    </main>
  )
}
