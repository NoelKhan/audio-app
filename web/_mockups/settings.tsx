'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Music,
  User,
  Moon,
  Sun,
  Volume2,
  HardDrive,
  Sliders,
  Keyboard,
  Download,
  Globe,
  Lock,
  Bell,
  Save,
} from 'lucide-react';

export default function SettingsPage() {
  const [theme, setTheme] = useState('dark');
  const [audioQuality, setAudioQuality] = useState('high');
  const [settings, setSettings] = useState({
    autoPlay: true,
    crossfadeEnabled: true,
    crossfadeDuration: 5,
    normalization: true,
    hardwareAcceleration: true,
    showWaveforms: true,
    keyboardShortcuts: true,
    notifications: false,
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-black/60 backdrop-blur-lg border-b border-gray-800 px-4 py-4">
        <div className="container mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Music className="h-8 w-8 text-purple-400" />
            <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text text-transparent">
              Settings
            </span>
          </Link>
          <Link href="/" className="text-purple-400 hover:underline">
            Back to Player
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Appearance */}
        <section className="bg-gray-900/50 rounded-xl border border-gray-800 p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Sun className="h-5 w-5 text-purple-400" />
            Appearance
          </h2>

          <div className="space-y-4">
            <div>
              <label className="text-gray-400 text-sm block mb-3">Theme</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { key: 'dark', label: 'Dark', icon: Moon },
                  { key: 'light', label: 'Light', icon: Sun },
                  { key: 'system', label: 'System', icon: Globe },
                ].map((option) => {
                  const Icon = option.icon;
                  return (
                    <button
                      key={option.key}
                      onClick={() => setTheme(option.key)}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        theme === option.key
                          ? 'border-purple-500 bg-purple-500/20'
                          : 'border-gray-800 hover:border-gray-700'
                      }`}
                    >
                      <Icon
                        className={`h-6 w-6 mx-auto mb-2 ${theme === option.key ? 'text-purple-400' : 'text-gray-400'}`}
                      />
                      <p className={theme === option.key ? 'text-purple-400' : 'text-gray-400'}>{option.label}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between py-3 border-t border-gray-800">
              <div>
                <p className="font-medium">Show Waveforms</p>
                <p className="text-gray-500 text-sm">Display audio waveforms in player</p>
              </div>
              <button
                onClick={() => setSettings((prev) => ({ ...prev, showWaveforms: !prev.showWaveforms }))}
                className={`w-12 h-6 rounded-full transition-all ${settings.showWaveforms ? 'bg-purple-500' : 'bg-gray-700'}`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-all ${settings.showWaveforms ? 'translate-x-6' : 'translate-x-0.5'}`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* Audio Settings */}
        <section className="bg-gray-900/50 rounded-xl border border-gray-800 p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Volume2 className="h-5 w-5 text-purple-400" />
            Audio Settings
          </h2>

          <div className="space-y-4">
            <div>
              <label className="text-gray-400 text-sm block mb-3">Audio Quality</label>
              <div className="grid grid-cols-3 gap-3">
                {['normal', 'high', 'lossless'].map((quality) => (
                  <button
                    key={quality}
                    onClick={() => setAudioQuality(quality)}
                    className={`p-3 rounded-lg border transition-all ${
                      audioQuality === quality
                        ? 'border-purple-500 bg-purple-500/20 text-purple-400'
                        : 'border-gray-800 hover:border-gray-700 text-gray-400'
                    }`}
                  >
                    {quality.charAt(0).toUpperCase() + quality.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between py-3 border-t border-gray-800">
              <div>
                <p className="font-medium">Auto-play</p>
                <p className="text-gray-500 text-sm">Automatically play next track</p>
              </div>
              <button
                onClick={() => setSettings((prev) => ({ ...prev, autoPlay: !prev.autoPlay }))}
                className={`w-12 h-6 rounded-full transition-all ${settings.autoPlay ? 'bg-purple-500' : 'bg-gray-700'}`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-all ${settings.autoPlay ? 'translate-x-6' : 'translate-x-0.5'}`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between py-3 border-t border-gray-800">
              <div>
                <p className="font-medium">Crossfade</p>
                <p className="text-gray-500 text-sm">Smooth transitions between tracks</p>
              </div>
              <button
                onClick={() => setSettings((prev) => ({ ...prev, crossfadeEnabled: !prev.crossfadeEnabled }))}
                className={`w-12 h-6 rounded-full transition-all ${settings.crossfadeEnabled ? 'bg-purple-500' : 'bg-gray-700'}`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-all ${settings.crossfadeEnabled ? 'translate-x-6' : 'translate-x-0.5'}`}
                />
              </button>
            </div>

            {settings.crossfadeEnabled && (
              <div className="pl-4 border-l-2 border-purple-500/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400">Crossfade Duration</span>
                  <span className="text-purple-400">{settings.crossfadeDuration}s</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="12"
                  value={settings.crossfadeDuration}
                  onChange={(e) => setSettings((prev) => ({ ...prev, crossfadeDuration: Number(e.target.value) }))}
                  className="w-full h-2 bg-gray-800 rounded-full appearance-none cursor-pointer accent-purple-500"
                />
              </div>
            )}

            <div className="flex items-center justify-between py-3 border-t border-gray-800">
              <div>
                <p className="font-medium">Audio Normalization</p>
                <p className="text-gray-500 text-sm">Maintain consistent volume levels</p>
              </div>
              <button
                onClick={() => setSettings((prev) => ({ ...prev, normalization: !prev.normalization }))}
                className={`w-12 h-6 rounded-full transition-all ${settings.normalization ? 'bg-purple-500' : 'bg-gray-700'}`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-all ${settings.normalization ? 'translate-x-6' : 'translate-x-0.5'}`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* Performance */}
        <section className="bg-gray-900/50 rounded-xl border border-gray-800 p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <HardDrive className="h-5 w-5 text-purple-400" />
            Performance
          </h2>

          <div className="flex items-center justify-between py-3">
            <div>
              <p className="font-medium">Hardware Acceleration</p>
              <p className="text-gray-500 text-sm">Use GPU for audio processing</p>
            </div>
            <button
              onClick={() => setSettings((prev) => ({ ...prev, hardwareAcceleration: !prev.hardwareAcceleration }))}
              className={`w-12 h-6 rounded-full transition-all ${settings.hardwareAcceleration ? 'bg-purple-500' : 'bg-gray-700'}`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white transition-all ${settings.hardwareAcceleration ? 'translate-x-6' : 'translate-x-0.5'}`}
              />
            </button>
          </div>
        </section>

        {/* Keyboard Shortcuts */}
        <section className="bg-gray-900/50 rounded-xl border border-gray-800 p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Keyboard className="h-5 w-5 text-purple-400" />
            Keyboard Shortcuts
          </h2>

          <div className="flex items-center justify-between py-3 mb-4">
            <div>
              <p className="font-medium">Enable Shortcuts</p>
              <p className="text-gray-500 text-sm">Use keyboard to control playback</p>
            </div>
            <button
              onClick={() => setSettings((prev) => ({ ...prev, keyboardShortcuts: !prev.keyboardShortcuts }))}
              className={`w-12 h-6 rounded-full transition-all ${settings.keyboardShortcuts ? 'bg-purple-500' : 'bg-gray-700'}`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white transition-all ${settings.keyboardShortcuts ? 'translate-x-6' : 'translate-x-0.5'}`}
              />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            {[
              { key: 'Space', action: 'Play/Pause' },
              { key: '→', action: 'Next Track' },
              { key: '←', action: 'Previous Track' },
              { key: 'M', action: 'Mute' },
              { key: '↑', action: 'Volume Up' },
              { key: '↓', action: 'Volume Down' },
            ].map((shortcut) => (
              <div key={shortcut.key} className="flex items-center justify-between p-2 bg-black/30 rounded-lg">
                <span className="text-gray-400">{shortcut.action}</span>
                <kbd className="px-2 py-1 bg-gray-800 rounded text-purple-400">{shortcut.key}</kbd>
              </div>
            ))}
          </div>
        </section>

        {/* Save Button */}
        <div className="flex justify-end">
          <button className="px-6 py-3 bg-purple-600 hover:bg-purple-500 rounded-lg flex items-center gap-2 transition-all">
            <Save className="h-5 w-5" />
            Save Settings
          </button>
        </div>
      </main>
    </div>
  );
}
