'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Music,
  Mic,
  Square,
  Play,
  Pause,
  Download,
  Trash2,
  Clock,
  AudioWaveform,
  Settings,
  Volume2,
} from 'lucide-react';
import { noise } from '@/lib/audioUtils';

interface Recording {
  id: string;
  name: string;
  duration: string;
  date: string;
  size: string;
  waveform: number[];
}

export default function RecordPage() {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [inputLevel, setInputLevel] = useState(65);

  const recordings: Recording[] = [
    {
      id: '1',
      name: 'DJ Session 1',
      duration: '12:34',
      date: 'Today, 2:30 PM',
      size: '24.5 MB',
      waveform: [30, 50, 70, 40, 60, 80, 45, 55, 65, 75],
    },
    {
      id: '2',
      name: 'Live Mix Recording',
      duration: '45:12',
      date: 'Yesterday',
      size: '86.3 MB',
      waveform: [60, 70, 50, 80, 65, 75, 55, 85, 70, 60],
    },
    {
      id: '3',
      name: 'Beat Making Session',
      duration: '8:45',
      date: 'Jan 15, 2024',
      size: '16.8 MB',
      waveform: [40, 60, 45, 70, 55, 65, 50, 75, 60, 55],
    },
    {
      id: '4',
      name: 'Vocal Recording',
      duration: '3:21',
      date: 'Jan 14, 2024',
      size: '6.4 MB',
      waveform: [35, 55, 65, 45, 75, 50, 60, 70, 55, 65],
    },
  ];

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-black/60 backdrop-blur-lg border-b border-gray-800">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <Music className="h-8 w-8 text-purple-400" />
              <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text text-transparent">
                My Personal DJ
              </span>
            </Link>
            <nav className="flex items-center gap-4">
              <Link href="/" className="text-gray-400 hover:text-white">
                Player
              </Link>
              <Link href="/library" className="text-gray-400 hover:text-white">
                Library
              </Link>
              <Link href="/playlists" className="text-gray-400 hover:text-white">
                Playlists
              </Link>
              <Link href="/record" className="text-purple-400">
                Record
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Recording Interface */}
          <div className="space-y-6">
            {/* Main Recording Card */}
            <div className="bg-gray-900/50 rounded-2xl border border-gray-800 p-8">
              <h2 className="text-2xl font-bold mb-6 text-center">Audio Recorder</h2>

              {/* Recording Timer */}
              <div className="text-center mb-8">
                <div className={`text-6xl font-mono ${isRecording ? 'text-red-400' : 'text-gray-400'}`}>
                  {formatTime(recordingTime)}
                </div>
                <p className="text-gray-500 mt-2">
                  {isRecording ? (isPaused ? 'Paused' : 'Recording...') : 'Ready to record'}
                </p>
              </div>

              {/* AudioWaveform Visualizer */}
              <div className="h-24 bg-black/50 rounded-xl mb-8 flex items-center justify-center gap-1 px-4 overflow-hidden">
                {Array.from({ length: 40 }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-1.5 rounded-full transition-all ${isRecording && !isPaused ? 'bg-red-500' : 'bg-gray-600'}`}
                    style={{
                      height: isRecording && !isPaused ? `${20 + noise(i, inputLevel) * 60}%` : '20%',
                      transition: 'height 0.1s ease',
                    }}
                  />
                ))}
              </div>

              {/* Controls */}
              <div className="flex justify-center gap-4">
                {!isRecording ? (
                  <button
                    onClick={() => setIsRecording(true)}
                    className="w-20 h-20 bg-red-500 hover:bg-red-400 rounded-full flex items-center justify-center shadow-lg transition-all"
                  >
                    <div className="w-8 h-8 bg-white rounded-full" />
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => setIsPaused(!isPaused)}
                      className="w-16 h-16 bg-gray-800 hover:bg-gray-700 rounded-full flex items-center justify-center transition-all"
                    >
                      {isPaused ? <Play className="h-6 w-6" /> : <Pause className="h-6 w-6" />}
                    </button>
                    <button
                      onClick={() => {
                        setIsRecording(false);
                        setIsPaused(false);
                        setRecordingTime(0);
                      }}
                      className="w-16 h-16 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-full flex items-center justify-center transition-all"
                    >
                      <Square className="h-6 w-6" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Input Settings */}
            <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Settings className="h-5 w-5 text-purple-400" />
                Input Settings
              </h3>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="flex items-center gap-2">
                      <Mic className="h-4 w-4 text-gray-400" />
                      Input Level
                    </span>
                    <span className="text-purple-400">{inputLevel}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={inputLevel}
                    onChange={(e) => setInputLevel(Number(e.target.value))}
                    className="w-full h-2 bg-gray-800 rounded-full appearance-none cursor-pointer accent-purple-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-black/30 rounded-xl">
                    <p className="text-gray-400 text-sm">Input Device</p>
                    <p className="font-medium">Built-in Microphone</p>
                  </div>
                  <div className="p-4 bg-black/30 rounded-xl">
                    <p className="text-gray-400 text-sm">Format</p>
                    <p className="font-medium">WAV 44.1kHz</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recordings List */}
          <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-purple-400" />
              Recent Recordings
            </h3>

            <div className="space-y-3">
              {recordings.map((recording) => (
                <div
                  key={recording.id}
                  className="bg-black/30 rounded-xl p-4 border border-gray-800 hover:border-purple-500/50 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <button className="w-12 h-12 bg-purple-600/20 hover:bg-purple-600/30 rounded-full flex items-center justify-center transition-all">
                      <Play className="h-5 w-5 text-purple-400" />
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{recording.name}</p>
                      <p className="text-gray-500 text-sm">{recording.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-gray-400">{recording.duration}</p>
                      <p className="text-gray-500 text-xs">{recording.size}</p>
                    </div>
                  </div>

                  {/* Mini AudioWaveform */}
                  <div className="flex items-end gap-0.5 h-8 mt-3">
                    {recording.waveform.map((height, i) => (
                      <div key={i} className="flex-1 bg-purple-500/30 rounded-t" style={{ height: `${height}%` }} />
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 mt-3 opacity-0 group-hover:opacity-100 transition-all">
                    <button className="flex-1 py-2 bg-purple-600/20 hover:bg-purple-600/30 text-purple-400 rounded-lg text-sm flex items-center justify-center gap-2">
                      <Download className="h-4 w-4" />
                      Export
                    </button>
                    <button className="py-2 px-4 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
