'use client';

import { useState } from 'react';
import { Upload, Play, Pause } from 'lucide-react';

export default function DJControls() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [pitch, setPitch] = useState(0);
  const [tempo, setTempo] = useState(100);
  const [reverb, setReverb] = useState(0);
  const [delay, setDelay] = useState(0);
  const [distortion, setDistortion] = useState(0);
  const [lowEQ, setLowEQ] = useState(0);
  const [midEQ, setMidEQ] = useState(0);
  const [highEQ, setHighEQ] = useState(0);
  const [crossfade, setCrossfade] = useState(50);

  return (
    <div className="space-y-6">
      {/* Deck Upload */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-gray-800/30 rounded-xl p-6 border border-gray-700">
          <h3 className="text-lg font-bold mb-4 text-purple-400">Deck A</h3>
          <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-purple-500 transition-colors">
            <Upload size={32} className="text-gray-400 mb-2" />
            <span className="text-gray-400 text-sm">Load Track A</span>
            <input type="file" accept="audio/*" className="hidden" />
          </label>
        </div>

        <div className="bg-gray-800/30 rounded-xl p-6 border border-gray-700">
          <h3 className="text-lg font-bold mb-4 text-pink-400">Deck B</h3>
          <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-pink-500 transition-colors">
            <Upload size={32} className="text-gray-400 mb-2" />
            <span className="text-gray-400 text-sm">Load Track B</span>
            <input type="file" accept="audio/*" className="hidden" />
          </label>
        </div>
      </div>

      {/* Crossfader */}
      <div className="bg-gradient-to-r from-purple-900/30 via-gray-800/30 to-pink-900/30 rounded-xl p-6 border border-gray-700">
        <h3 className="text-lg font-bold mb-4 text-center">Crossfader</h3>
        <div className="flex items-center gap-4">
          <span className="text-purple-400 font-bold">A</span>
          <input
            type="range"
            min="0"
            max="100"
            value={crossfade}
            onChange={(e) => setCrossfade(Number(e.target.value))}
            className="flex-1 h-3 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
          <span className="text-pink-400 font-bold">B</span>
        </div>
        <div className="text-center mt-2 text-sm text-gray-400">
          {crossfade < 50 ? `A: ${100 - crossfade * 2}%` : crossfade > 50 ? `B: ${(crossfade - 50) * 2}%` : 'Center'}
        </div>
      </div>

      {/* DJ Controls Grid */}
      <div className="grid grid-cols-2 gap-6">
        {/* Pitch & Tempo */}
        <div className="bg-gray-800/30 rounded-xl p-6 border border-gray-700 space-y-4">
          <h3 className="text-lg font-bold mb-4">Pitch & Tempo</h3>

          <div>
            <label className="block text-sm text-gray-400 mb-2">
              Pitch Shift: {pitch > 0 ? '+' : ''}
              {pitch} semitones
            </label>
            <input
              type="range"
              min="-12"
              max="12"
              value={pitch}
              onChange={(e) => setPitch(Number(e.target.value))}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Tempo: {tempo}%</label>
            <input
              type="range"
              min="50"
              max="150"
              value={tempo}
              onChange={(e) => setTempo(Number(e.target.value))}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <button
            onClick={() => {
              setPitch(0);
              setTempo(100);
            }}
            className="w-full px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-sm"
          >
            Reset
          </button>
        </div>

        {/* Effects */}
        <div className="bg-gray-800/30 rounded-xl p-6 border border-gray-700 space-y-4">
          <h3 className="text-lg font-bold mb-4">Effects</h3>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Reverb: {reverb}%</label>
            <input
              type="range"
              min="0"
              max="100"
              value={reverb}
              onChange={(e) => setReverb(Number(e.target.value))}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Delay: {delay}%</label>
            <input
              type="range"
              min="0"
              max="100"
              value={delay}
              onChange={(e) => setDelay(Number(e.target.value))}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Distortion: {distortion}%</label>
            <input
              type="range"
              min="0"
              max="100"
              value={distortion}
              onChange={(e) => setDistortion(Number(e.target.value))}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* EQ Controls */}
      <div className="bg-gray-800/30 rounded-xl p-6 border border-gray-700">
        <h3 className="text-lg font-bold mb-6">3-Band Equalizer</h3>
        <div className="grid grid-cols-3 gap-6">
          <div className="flex flex-col items-center">
            <label className="text-sm text-gray-400 mb-2">Low</label>
            <input
              type="range"
              min="-12"
              max="12"
              value={lowEQ}
              onChange={(e) => setLowEQ(Number(e.target.value))}
              className="h-32 appearance-none bg-gray-700 rounded-lg cursor-pointer"
              style={{ writingMode: 'vertical-lr' as any, WebkitAppearance: 'slider-vertical' as any }}
            />
            <span className="text-xs text-gray-500 mt-2">
              {lowEQ > 0 ? '+' : ''}
              {lowEQ} dB
            </span>
          </div>

          <div className="flex flex-col items-center">
            <label className="text-sm text-gray-400 mb-2">Mid</label>
            <input
              type="range"
              min="-12"
              max="12"
              value={midEQ}
              onChange={(e) => setMidEQ(Number(e.target.value))}
              className="h-32 appearance-none bg-gray-700 rounded-lg cursor-pointer"
              style={{ writingMode: 'vertical-lr' as any, WebkitAppearance: 'slider-vertical' as any }}
            />
            <span className="text-xs text-gray-500 mt-2">
              {midEQ > 0 ? '+' : ''}
              {midEQ} dB
            </span>
          </div>

          <div className="flex flex-col items-center">
            <label className="text-sm text-gray-400 mb-2">High</label>
            <input
              type="range"
              min="-12"
              max="12"
              value={highEQ}
              onChange={(e) => setHighEQ(Number(e.target.value))}
              className="h-32 appearance-none bg-gray-700 rounded-lg cursor-pointer"
              style={{ writingMode: 'vertical-lr' as any, WebkitAppearance: 'slider-vertical' as any }}
            />
            <span className="text-xs text-gray-500 mt-2">
              {highEQ > 0 ? '+' : ''}
              {highEQ} dB
            </span>
          </div>
        </div>

        <button
          onClick={() => {
            setLowEQ(0);
            setMidEQ(0);
            setHighEQ(0);
          }}
          className="w-full mt-6 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
        >
          Reset EQ
        </button>
      </div>

      {/* Playback Controls */}
      <div className="bg-gradient-to-r from-purple-900/30 to-pink-900/30 rounded-xl p-6 border border-purple-500/30">
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-6 bg-purple-600 hover:bg-purple-700 rounded-full transition-colors"
          >
            {isPlaying ? <Pause size={32} /> : <Play size={32} />}
          </button>
          <div className="flex flex-col items-center">
            <span className="text-sm text-gray-400">Master Output</span>
            <span className="text-lg font-bold">{isPlaying ? 'PLAYING' : 'STOPPED'}</span>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="bg-blue-900/20 rounded-xl p-4 border border-blue-500/30">
        <p className="text-sm text-blue-300">
          💡 <strong>Tip:</strong> All modifications are non-destructive and work on copies of your original files. Use
          the crossfader to blend between Deck A and Deck B smoothly.
        </p>
      </div>
    </div>
  );
}
