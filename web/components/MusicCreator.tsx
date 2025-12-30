'use client'

import { useState } from 'react'
import { Play, Square, Download, Save } from 'lucide-react'

const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const DRUM_PADS = [
  'Kick', 'Snare', 'Hi-Hat', 'Clap',
  'Tom 1', 'Tom 2', 'Crash', 'Ride',
  'Perc 1', 'Perc 2', 'Perc 3', 'Perc 4',
  'FX 1', 'FX 2', 'FX 3', 'FX 4'
]

export default function MusicCreator() {
  const [isRecording, setIsRecording] = useState(false)
  const [selectedOctave, setSelectedOctave] = useState(4)
  const [activeNotes, setActiveNotes] = useState<Set<string>>(new Set())

  const handleNotePress = (note: string) => {
    const newActiveNotes = new Set(activeNotes)
    newActiveNotes.add(note)
    setActiveNotes(newActiveNotes)
    
    // Remove after animation
    setTimeout(() => {
      const updated = new Set(activeNotes)
      updated.delete(note)
      setActiveNotes(updated)
    }, 200)
  }

  return (
    <div className="space-y-6">
      {/* Recording Controls */}
      <div className="bg-gradient-to-r from-red-900/30 to-purple-900/30 rounded-xl p-6 border border-red-500/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsRecording(!isRecording)}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all ${
                isRecording
                  ? 'bg-red-600 hover:bg-red-700 animate-pulse'
                  : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              {isRecording ? (
                <>
                  <Square size={20} />
                  Stop Recording
                </>
              ) : (
                <>
                  <Play size={20} />
                  Start Recording
                </>
              )}
            </button>
            <span className="text-sm text-gray-400">
              {isRecording ? '● REC' : 'Ready to record'}
            </span>
          </div>
          
          <div className="flex gap-2">
            <button className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors">
              <Save size={18} />
              Save Project
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors">
              <Download size={18} />
              Export Audio
            </button>
          </div>
        </div>
      </div>

      {/* Virtual Piano */}
      <div className="bg-gray-800/30 rounded-xl p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold">Virtual Piano</h3>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">Octave:</span>
            <button
              onClick={() => setSelectedOctave(Math.max(0, selectedOctave - 1))}
              className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded transition-colors"
            >
              -
            </button>
            <span className="px-4 py-1 bg-gray-700 rounded font-bold">{selectedOctave}</span>
            <button
              onClick={() => setSelectedOctave(Math.min(8, selectedOctave + 1))}
              className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded transition-colors"
            >
              +
            </button>
          </div>
        </div>

        {/* Piano Keys */}
        <div className="relative h-48 bg-gray-900 rounded-lg overflow-hidden">
          <div className="flex h-full">
            {NOTES.map((note, index) => {
              const isBlackKey = note.includes('#')
              const noteId = `${note}${selectedOctave}`
              const isActive = activeNotes.has(noteId)
              
              return (
                <button
                  key={noteId}
                  onClick={() => handleNotePress(noteId)}
                  className={`relative transition-all ${
                    isBlackKey
                      ? `absolute w-12 h-28 z-10 ${isActive ? 'bg-purple-600' : 'bg-black hover:bg-gray-800'} border-2 border-gray-900`
                      : `flex-1 h-full ${isActive ? 'bg-purple-400' : 'bg-white hover:bg-gray-200'} border-r border-gray-300`
                  }`}
                  style={
                    isBlackKey
                      ? { left: `${(index - 0.5) * (100 / 12)}%` }
                      : {}
                  }
                >
                  <span className={`absolute bottom-2 left-1/2 -translate-x-1/2 text-xs font-bold ${
                    isBlackKey ? 'text-white' : 'text-black'
                  }`}>
                    {note}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <p className="text-xs text-gray-500 mt-2 text-center">
          Click keys or use your computer keyboard to play notes
        </p>
      </div>

      {/* Drum Pads */}
      <div className="bg-gray-800/30 rounded-xl p-6 border border-gray-700">
        <h3 className="text-lg font-bold mb-6">Drum Pads</h3>
        <div className="grid grid-cols-4 gap-3">
          {DRUM_PADS.map((pad, index) => (
            <button
              key={pad}
              className="aspect-square bg-gradient-to-br from-gray-700 to-gray-800 hover:from-purple-600 hover:to-pink-600 rounded-lg flex flex-col items-center justify-center transition-all hover:scale-105 active:scale-95 border border-gray-600"
            >
              <span className="text-2xl font-bold">{index + 1}</span>
              <span className="text-xs text-gray-400 mt-1">{pad}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Sequencer */}
      <div className="bg-gray-800/30 rounded-xl p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold">Step Sequencer</h3>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">BPM:</span>
            <input
              type="number"
              defaultValue={120}
              min={60}
              max={200}
              className="w-20 px-3 py-1 bg-gray-700 rounded text-center"
            />
            <button className="px-4 py-1 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors ml-2">
              <Play size={16} />
            </button>
          </div>
        </div>

        {/* Sequencer Grid */}
        <div className="overflow-x-auto">
          <div className="grid grid-rows-4 gap-1 min-w-max">
            {['Kick', 'Snare', 'Hi-Hat', 'Clap'].map((instrument) => (
              <div key={instrument} className="flex items-center gap-1">
                <span className="text-xs text-gray-400 w-16">{instrument}</span>
                <div className="flex gap-1">
                  {Array.from({ length: 16 }).map((_, step) => (
                    <button
                      key={step}
                      className={`w-10 h-10 rounded ${
                        step % 4 === 0
                          ? 'bg-gray-700 hover:bg-purple-600'
                          : 'bg-gray-800 hover:bg-purple-600'
                      } transition-colors`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Synthesizer Controls */}
      <div className="bg-gray-800/30 rounded-xl p-6 border border-gray-700">
        <h3 className="text-lg font-bold mb-6">Synthesizer</h3>
        <div className="grid grid-cols-3 gap-6">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Waveform</label>
            <select className="w-full px-3 py-2 bg-gray-700 rounded-lg">
              <option>Sine</option>
              <option>Square</option>
              <option>Sawtooth</option>
              <option>Triangle</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Attack</label>
            <input
              type="range"
              min="0"
              max="100"
              defaultValue={10}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Release</label>
            <input
              type="range"
              min="0"
              max="100"
              defaultValue={30}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Filter Cutoff</label>
            <input
              type="range"
              min="0"
              max="100"
              defaultValue={70}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Resonance</label>
            <input
              type="range"
              min="0"
              max="100"
              defaultValue={20}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Volume</label>
            <input
              type="range"
              min="0"
              max="100"
              defaultValue={80}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="bg-purple-900/20 rounded-xl p-4 border border-purple-500/30">
        <p className="text-sm text-purple-300">
          🎹 <strong>Create Music:</strong> Use the virtual piano, drum pads, and step sequencer to create your own tracks. 
          Record your performance and export as audio files.
        </p>
      </div>
    </div>
  )
}
