'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Music, Sliders, Mic2, Speaker, AudioWaveform, Save, Trash2, Volume2, RotateCcw } from 'lucide-react';
import { noise } from '@/lib/audioUtils';

interface Effect {
  id: string;
  name: string;
  icon: string;
  params: EffectParam[];
}

interface EffectParam {
  name: string;
  value: number;
  min: number;
  max: number;
  unit: string;
}

export default function EffectsPage() {
  const [effects, setEffects] = useState<Effect[]>([
    {
      id: 'reverb',
      name: 'Reverb',
      icon: '🏛️',
      params: [
        { name: 'Room Size', value: 50, min: 0, max: 100, unit: '%' },
        { name: 'Decay', value: 2.5, min: 0.1, max: 10, unit: 's' },
        { name: 'Wet/Dry', value: 30, min: 0, max: 100, unit: '%' },
      ],
    },
    {
      id: 'delay',
      name: 'Delay',
      icon: '⏱️',
      params: [
        { name: 'Time', value: 250, min: 10, max: 1000, unit: 'ms' },
        { name: 'Feedback', value: 40, min: 0, max: 95, unit: '%' },
        { name: 'Mix', value: 25, min: 0, max: 100, unit: '%' },
      ],
    },
    {
      id: 'distortion',
      name: 'Distortion',
      icon: '⚡',
      params: [
        { name: 'Drive', value: 30, min: 0, max: 100, unit: '%' },
        { name: 'Tone', value: 50, min: 0, max: 100, unit: '%' },
        { name: 'Output', value: 70, min: 0, max: 100, unit: '%' },
      ],
    },
    {
      id: 'filter',
      name: 'Filter',
      icon: '🎛️',
      params: [
        { name: 'Cutoff', value: 5000, min: 20, max: 20000, unit: 'Hz' },
        { name: 'Resonance', value: 30, min: 0, max: 100, unit: '%' },
        { name: 'Type', value: 0, min: 0, max: 2, unit: '' },
      ],
    },
    {
      id: 'compressor',
      name: 'Compressor',
      icon: '📊',
      params: [
        { name: 'Threshold', value: -20, min: -60, max: 0, unit: 'dB' },
        { name: 'Ratio', value: 4, min: 1, max: 20, unit: ':1' },
        { name: 'Attack', value: 10, min: 0.1, max: 100, unit: 'ms' },
      ],
    },
    {
      id: 'chorus',
      name: 'Chorus',
      icon: '🎭',
      params: [
        { name: 'Rate', value: 1.5, min: 0.1, max: 10, unit: 'Hz' },
        { name: 'Depth', value: 50, min: 0, max: 100, unit: '%' },
        { name: 'Mix', value: 40, min: 0, max: 100, unit: '%' },
      ],
    },
  ]);

  const [activeEffect, setActiveEffect] = useState<string>('reverb');
  const [masterVolume, setMasterVolume] = useState(75);

  const updateParam = (effectId: string, paramName: string, newValue: number) => {
    setEffects((prev) =>
      prev.map((effect) => {
        if (effect.id === effectId) {
          return {
            ...effect,
            params: effect.params.map((param) => (param.name === paramName ? { ...param, value: newValue } : param)),
          };
        }
        return effect;
      })
    );
  };

  const currentEffect = effects.find((e) => e.id === activeEffect);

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
              <Link href="/effects" className="text-purple-400">
                Effects
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Effects List */}
          <div className="lg:w-80">
            <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-4">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Sliders className="h-5 w-5 text-purple-400" />
                Effects Chain
              </h2>

              <div className="space-y-2">
                {effects.map((effect) => (
                  <button
                    key={effect.id}
                    onClick={() => setActiveEffect(effect.id)}
                    className={`w-full p-4 rounded-xl text-left transition-all flex items-center gap-4 ${
                      activeEffect === effect.id
                        ? 'bg-purple-600/20 border border-purple-500/50'
                        : 'bg-black/30 border border-gray-800 hover:bg-gray-800/50'
                    }`}
                  >
                    <div className="text-3xl">{effect.icon}</div>
                    <div className="flex-1">
                      <p className="font-medium">{effect.name}</p>
                      <p className="text-gray-500 text-xs">{effect.params.length} parameters</p>
                    </div>
                    <div
                      className={`w-3 h-3 rounded-full ${activeEffect === effect.id ? 'bg-purple-500' : 'bg-gray-600'}`}
                    />
                  </button>
                ))}
              </div>

              {/* Master Volume */}
              <div className="mt-6 pt-6 border-t border-gray-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="flex items-center gap-2">
                    <Volume2 className="h-4 w-4 text-gray-400" />
                    Master Volume
                  </span>
                  <span className="text-purple-400">{masterVolume}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={masterVolume}
                  onChange={(e) => setMasterVolume(Number(e.target.value))}
                  className="w-full h-2 bg-gray-800 rounded-full appearance-none cursor-pointer accent-purple-500"
                />
              </div>
            </div>
          </div>

          {/* Effect Controls */}
          {currentEffect && (
            <div className="flex-1">
              <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="text-5xl">{currentEffect.icon}</div>
                    <div>
                      <h2 className="text-2xl font-bold">{currentEffect.name}</h2>
                      <p className="text-gray-400">Adjust parameters below</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-all" title="Reset">
                      <RotateCcw className="h-5 w-5" />
                    </button>
                    <button className="px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg transition-all flex items-center gap-2">
                      <Save className="h-4 w-4" />
                      Save Preset
                    </button>
                  </div>
                </div>

                {/* Parameters */}
                <div className="space-y-8">
                  {currentEffect.params.map((param) => (
                    <div key={param.name} className="bg-black/30 rounded-xl p-6">
                      <div className="flex items-center justify-between mb-4">
                        <span className="font-medium">{param.name}</span>
                        <span className="text-purple-400 font-mono text-lg">
                          {param.value}
                          {param.unit}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={param.min}
                        max={param.max}
                        step={(param.max - param.min) / 100}
                        value={param.value}
                        onChange={(e) => updateParam(currentEffect.id, param.name, Number(e.target.value))}
                        className="w-full h-3 bg-gray-800 rounded-full appearance-none cursor-pointer accent-purple-500"
                      />
                      <div className="flex justify-between mt-2 text-xs text-gray-500">
                        <span>
                          {param.min}
                          {param.unit}
                        </span>
                        <span>
                          {param.max}
                          {param.unit}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Visualizer */}
              <div className="mt-6 bg-gray-900/50 rounded-xl border border-gray-800 p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Speaker className="h-5 w-5 text-purple-400" />
                  Audio Visualizer
                </h3>
                <div className="h-32 bg-black/50 rounded-xl flex items-end justify-center gap-1 px-4">
                  {Array.from({ length: 32 }).map((_, i) => (
                    <div
                      key={i}
                      className="w-2 bg-gradient-to-t from-purple-600 to-pink-500 rounded-t"
                      style={{
                        height: `${noise(i) * 100}%`,
                        animation: 'pulse 0.5s ease-in-out infinite',
                        animationDelay: `${i * 50}ms`,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
