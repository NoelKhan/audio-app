'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  Music,
  Disc3,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Headphones,
  Repeat,
  Shuffle,
  Crosshair,
} from 'lucide-react';
import { noise } from '@/lib/audioUtils';

interface Deck {
  id: 'A' | 'B';
  track: string;
  artist: string;
  bpm: number;
  pitch: number;
  volume: number;
  isPlaying: boolean;
  position: number;
  loopStart: number | null;
  loopEnd: number | null;
}

export default function MixerPage() {
  const [crossfader, setCrossfader] = useState(50);
  const [masterVolume, setMasterVolume] = useState(75);
  const [decks, setDecks] = useState<Record<'A' | 'B', Deck>>({
    A: {
      id: 'A',
      track: 'Midnight Drive',
      artist: 'Synthwave Dreams',
      bpm: 120,
      pitch: 0,
      volume: 75,
      isPlaying: false,
      position: 0,
      loopStart: null,
      loopEnd: null,
    },
    B: {
      id: 'B',
      track: 'Bass Drop',
      artist: 'DJ Thunder',
      bpm: 128,
      pitch: 0,
      volume: 75,
      isPlaying: false,
      position: 0,
      loopStart: null,
      loopEnd: null,
    },
  });

  const updateDeck = (deckId: 'A' | 'B', updates: Partial<Deck>) => {
    setDecks((prev) => ({
      ...prev,
      [deckId]: { ...prev[deckId], ...updates },
    }));
  };

  const EQKnob = ({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) => (
    <div className="flex flex-col items-center">
      <div
        className="w-12 h-12 bg-gray-800 rounded-full border-2 border-gray-600 relative cursor-pointer"
        style={{
          background: `conic-gradient(from 225deg, #8b5cf6 ${((value + 12) / 24) * 270}deg, #1f2937 0)`,
        }}
      >
        <div className="absolute inset-1 bg-gray-900 rounded-full flex items-center justify-center text-xs font-mono">
          {value > 0 ? `+${value}` : value}
        </div>
      </div>
      <span className="text-xs text-gray-500 mt-1">{label}</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white">
      {/* Header */}
      <header className="bg-black/60 backdrop-blur-lg border-b border-gray-800 px-4 py-3">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Music className="h-8 w-8 text-purple-400" />
            <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text text-transparent">
              DJ Mixer
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Volume2 className="h-5 w-5 text-gray-400" />
              <span className="text-sm text-gray-400">Master</span>
              <input
                type="range"
                min="0"
                max="100"
                value={masterVolume}
                onChange={(e) => setMasterVolume(Number(e.target.value))}
                className="w-24 h-2 bg-gray-800 rounded-full appearance-none cursor-pointer accent-purple-500"
              />
              <span className="text-sm text-purple-400 w-8">{masterVolume}%</span>
            </div>
            <Link href="/" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg">
              Back to Player
            </Link>
          </div>
        </div>
      </header>

      <main className="p-4">
        <div className="grid grid-cols-[1fr_auto_1fr] gap-4 max-w-7xl mx-auto">
          {/* Deck A */}
          {(['A', 'B'] as const).map((deckId, idx) => {
            const deck = decks[deckId];
            return (
              <div key={deckId} className={idx === 1 ? 'hidden' : ''}>
                <div className="bg-gray-900/80 rounded-2xl border border-gray-800 p-6">
                  {/* Deck Header */}
                  <div className="flex items-center justify-between mb-4">
                    <span className={`text-3xl font-bold ${deckId === 'A' ? 'text-cyan-400' : 'text-pink-400'}`}>
                      DECK {deckId}
                    </span>
                    <div className="text-right">
                      <p className="font-bold">{deck.track}</p>
                      <p className="text-gray-400 text-sm">{deck.artist}</p>
                    </div>
                  </div>

                  {/* Turntable */}
                  <div className="relative w-48 h-48 mx-auto mb-6">
                    <div
                      className={`w-full h-full rounded-full bg-gradient-to-br from-gray-800 to-gray-900 border-4 ${
                        deckId === 'A' ? 'border-cyan-500/30' : 'border-pink-500/30'
                      } flex items-center justify-center ${deck.isPlaying ? 'animate-spin' : ''}`}
                      style={{ animationDuration: `${(60 / deck.bpm) * 4}s` }}
                    >
                      <div className="w-20 h-20 bg-gray-700 rounded-full flex items-center justify-center">
                        <Disc3 className={`h-12 w-12 ${deckId === 'A' ? 'text-cyan-400' : 'text-pink-400'}`} />
                      </div>
                    </div>
                  </div>

                  {/* Waveform */}
                  <div className="h-16 bg-black/50 rounded-lg mb-4 flex items-end px-2 gap-0.5">
                    {Array.from({ length: 50 }).map((_, i) => (
                      <div
                        key={i}
                        className={`flex-1 rounded-t ${
                          i < deck.position * 50 ? (deckId === 'A' ? 'bg-cyan-500' : 'bg-pink-500') : 'bg-gray-700'
                        }`}
                        style={{ height: `${30 + Math.sin(i * 0.5) * 30 + noise(i, deck.position) * 20}%` }}
                      />
                    ))}
                  </div>

                  {/* Transport Controls */}
                  <div className="flex justify-center gap-2 mb-6">
                    <button className="p-3 bg-gray-800 hover:bg-gray-700 rounded-lg">
                      <SkipBack className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => updateDeck(deckId, { isPlaying: !deck.isPlaying })}
                      className={`p-4 rounded-lg ${deck.isPlaying ? 'bg-purple-600' : 'bg-gray-800 hover:bg-gray-700'}`}
                    >
                      {deck.isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                    </button>
                    <button className="p-3 bg-gray-800 hover:bg-gray-700 rounded-lg">
                      <SkipForward className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Pitch/Tempo */}
                  <div className="flex items-center gap-4 mb-4">
                    <span className="text-gray-400 text-sm w-16">PITCH</span>
                    <input
                      type="range"
                      min="-8"
                      max="8"
                      step="0.1"
                      value={deck.pitch}
                      onChange={(e) => updateDeck(deckId, { pitch: Number(e.target.value) })}
                      className="flex-1 h-2 bg-gray-800 rounded-full appearance-none cursor-pointer accent-purple-500"
                    />
                    <span
                      className={`w-16 text-right font-mono ${deck.pitch !== 0 ? 'text-yellow-400' : 'text-gray-400'}`}
                    >
                      {deck.pitch > 0 ? '+' : ''}
                      {deck.pitch.toFixed(1)}%
                    </span>
                  </div>

                  {/* BPM Display */}
                  <div className="flex justify-between items-center p-3 bg-black/50 rounded-lg">
                    <span className="text-gray-400">BPM</span>
                    <span className={`text-2xl font-mono ${deckId === 'A' ? 'text-cyan-400' : 'text-pink-400'}`}>
                      {(deck.bpm * (1 + deck.pitch / 100)).toFixed(1)}
                    </span>
                  </div>

                  {/* Volume Fader */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-400 text-sm">VOLUME</span>
                      <span className="text-purple-400">{deck.volume}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={deck.volume}
                      onChange={(e) => updateDeck(deckId, { volume: Number(e.target.value) })}
                      className="w-full h-3 bg-gray-800 rounded-full appearance-none cursor-pointer accent-purple-500"
                    />
                  </div>
                </div>
              </div>
            );
          })}

          {/* Center - Mixer */}
          <div className="bg-gray-900/80 rounded-2xl border border-gray-800 p-6 w-80">
            <h3 className="text-center text-lg font-semibold mb-6">MIXER</h3>

            {/* EQ Sections */}
            {(['A', 'B'] as const).map((deckId) => (
              <div key={deckId} className="mb-6">
                <p className={`text-sm font-semibold mb-3 ${deckId === 'A' ? 'text-cyan-400' : 'text-pink-400'}`}>
                  DECK {deckId} EQ
                </p>
                <div className="flex justify-between">
                  <EQKnob label="HI" value={0} onChange={() => {}} />
                  <EQKnob label="MID" value={0} onChange={() => {}} />
                  <EQKnob label="LOW" value={0} onChange={() => {}} />
                  <EQKnob label="GAIN" value={0} onChange={() => {}} />
                </div>
              </div>
            ))}

            {/* Crossfader */}
            <div className="mt-8 pt-6 border-t border-gray-800">
              <p className="text-center text-sm text-gray-400 mb-4">CROSSFADER</p>
              <div className="relative">
                <div className="flex justify-between mb-2">
                  <span className="text-cyan-400 font-bold">A</span>
                  <span className="text-pink-400 font-bold">B</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={crossfader}
                  onChange={(e) => setCrossfader(Number(e.target.value))}
                  className="w-full h-4 bg-gradient-to-r from-cyan-500/30 via-purple-500/30 to-pink-500/30 rounded-full appearance-none cursor-pointer"
                />
              </div>
            </div>

            {/* Effects */}
            <div className="mt-6 grid grid-cols-2 gap-2">
              <button className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm">
                <Repeat className="h-4 w-4 mx-auto mb-1" />
                LOOP
              </button>
              <button className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm">
                <Shuffle className="h-4 w-4 mx-auto mb-1" />
                SYNC
              </button>
              <button className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm">
                <Crosshair className="h-4 w-4 mx-auto mb-1" />
                CUE
              </button>
              <button className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm">
                <Headphones className="h-4 w-4 mx-auto mb-1" />
                MONITOR
              </button>
            </div>
          </div>

          {/* Deck B */}
          <div>
            <div className="bg-gray-900/80 rounded-2xl border border-gray-800 p-6">
              {/* Same structure as Deck A but for B */}
              {(() => {
                const deck = decks.B;
                return (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-3xl font-bold text-pink-400">DECK B</span>
                      <div className="text-right">
                        <p className="font-bold">{deck.track}</p>
                        <p className="text-gray-400 text-sm">{deck.artist}</p>
                      </div>
                    </div>

                    <div className="relative w-48 h-48 mx-auto mb-6">
                      <div
                        className={`w-full h-full rounded-full bg-gradient-to-br from-gray-800 to-gray-900 border-4 border-pink-500/30 flex items-center justify-center ${deck.isPlaying ? 'animate-spin' : ''}`}
                        style={{ animationDuration: `${(60 / deck.bpm) * 4}s` }}
                      >
                        <div className="w-20 h-20 bg-gray-700 rounded-full flex items-center justify-center">
                          <Disc3 className="h-12 w-12 text-pink-400" />
                        </div>
                      </div>
                    </div>

                    <div className="h-16 bg-black/50 rounded-lg mb-4 flex items-end px-2 gap-0.5">
                      {Array.from({ length: 50 }).map((_, i) => (
                        <div
                          key={i}
                          className={`flex-1 rounded-t ${i < deck.position * 50 ? 'bg-pink-500' : 'bg-gray-700'}`}
                          style={{ height: `${30 + Math.cos(i * 0.4) * 30 + noise(i, deck.position) * 20}%` }}
                        />
                      ))}
                    </div>

                    <div className="flex justify-center gap-2 mb-6">
                      <button className="p-3 bg-gray-800 hover:bg-gray-700 rounded-lg">
                        <SkipBack className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => updateDeck('B', { isPlaying: !deck.isPlaying })}
                        className={`p-4 rounded-lg ${deck.isPlaying ? 'bg-purple-600' : 'bg-gray-800 hover:bg-gray-700'}`}
                      >
                        {deck.isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                      </button>
                      <button className="p-3 bg-gray-800 hover:bg-gray-700 rounded-lg">
                        <SkipForward className="h-5 w-5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-4 mb-4">
                      <span className="text-gray-400 text-sm w-16">PITCH</span>
                      <input
                        type="range"
                        min="-8"
                        max="8"
                        step="0.1"
                        value={deck.pitch}
                        onChange={(e) => updateDeck('B', { pitch: Number(e.target.value) })}
                        className="flex-1 h-2 bg-gray-800 rounded-full appearance-none cursor-pointer accent-purple-500"
                      />
                      <span
                        className={`w-16 text-right font-mono ${deck.pitch !== 0 ? 'text-yellow-400' : 'text-gray-400'}`}
                      >
                        {deck.pitch > 0 ? '+' : ''}
                        {deck.pitch.toFixed(1)}%
                      </span>
                    </div>

                    <div className="flex justify-between items-center p-3 bg-black/50 rounded-lg">
                      <span className="text-gray-400">BPM</span>
                      <span className="text-2xl font-mono text-pink-400">
                        {(deck.bpm * (1 + deck.pitch / 100)).toFixed(1)}
                      </span>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-400 text-sm">VOLUME</span>
                        <span className="text-purple-400">{deck.volume}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={deck.volume}
                        onChange={(e) => updateDeck('B', { volume: Number(e.target.value) })}
                        className="w-full h-3 bg-gray-800 rounded-full appearance-none cursor-pointer accent-purple-500"
                      />
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
