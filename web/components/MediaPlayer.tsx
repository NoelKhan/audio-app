'use client';

import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Repeat, Shuffle, Upload } from 'lucide-react';

type Track = {
  id: string;
  name: string;
  artist: string;
  duration: number;
  url: string;
};

export default function MediaPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(80);
  const [playlist, setPlaylist] = useState<Track[]>([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Read by the track-change effect without re-running it on every play/pause.
  const isPlayingRef = useRef(isPlaying);
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newTracks: Track[] = Array.from(files).map((file, index) => ({
      id: `track-${Date.now()}-${index}`,
      name: file.name.replace(/\.[^/.]+$/, ''),
      artist: 'Unknown Artist',
      duration: 0,
      url: URL.createObjectURL(file),
    }));

    setPlaylist([...playlist, ...newTracks]);
  };

  const togglePlayPause = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
    if (audioRef.current) {
      audioRef.current.volume = vol / 100;
    }
  };

  const currentTrack = playlist[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current && currentTrack) {
      audioRef.current.src = currentTrack.url;
      if (isPlayingRef.current) {
        audioRef.current.play();
      }
    }
  }, [currentTrackIndex, currentTrack]);

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Upload Section */}
      <div className="bg-gray-800/30 rounded-xl p-6 border border-gray-700">
        <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-purple-500 transition-colors">
          <Upload size={32} className="text-gray-400 mb-2" />
          <span className="text-gray-400">Click to upload audio files</span>
          <input type="file" accept="audio/*" multiple onChange={handleFileUpload} className="hidden" />
        </label>
      </div>

      {/* Current Track Display */}
      {currentTrack && (
        <div className="bg-gradient-to-r from-purple-900/30 to-pink-900/30 rounded-xl p-8 border border-purple-500/30">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <Volume2 size={40} className="text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-1">{currentTrack.name}</h2>
              <p className="text-gray-400">{currentTrack.artist}</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-6">
            <input
              type="range"
              min="0"
              max={duration}
              value={currentTime}
              onChange={handleSeek}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
            />
            <div className="flex justify-between text-sm text-gray-400 mt-2">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-4 mt-6">
            <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <Shuffle size={20} />
            </button>
            <button
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
              onClick={() => setCurrentTrackIndex(Math.max(0, currentTrackIndex - 1))}
            >
              <SkipBack size={24} />
            </button>
            <button
              onClick={togglePlayPause}
              className="p-4 bg-purple-600 hover:bg-purple-700 rounded-full transition-colors"
            >
              {isPlaying ? <Pause size={28} /> : <Play size={28} />}
            </button>
            <button
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
              onClick={() => setCurrentTrackIndex(Math.min(playlist.length - 1, currentTrackIndex + 1))}
            >
              <SkipForward size={24} />
            </button>
            <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <Repeat size={20} />
            </button>
          </div>

          {/* Volume Control */}
          <div className="flex items-center gap-3 mt-6 max-w-xs mx-auto">
            <Volume2 size={20} />
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={handleVolumeChange}
              className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
            <span className="text-sm text-gray-400 w-12">{volume}%</span>
          </div>
        </div>
      )}

      {/* Playlist */}
      <div className="bg-gray-800/30 rounded-xl p-6 border border-gray-700">
        <h3 className="text-xl font-bold mb-4">Playlist</h3>
        {playlist.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            No tracks in playlist. Upload some audio files to get started!
          </p>
        ) : (
          <div className="space-y-2">
            {playlist.map((track, index) => (
              <button
                key={track.id}
                onClick={() => setCurrentTrackIndex(index)}
                className={`w-full flex items-center gap-4 p-3 rounded-lg transition-colors ${
                  index === currentTrackIndex
                    ? 'bg-purple-600/30 border border-purple-500'
                    : 'bg-gray-700/30 hover:bg-gray-700/50'
                }`}
              >
                <div className="w-8 h-8 bg-gray-600 rounded flex items-center justify-center text-sm">{index + 1}</div>
                <div className="flex-1 text-left">
                  <div className="font-medium">{track.name}</div>
                  <div className="text-sm text-gray-400">{track.artist}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onEnded={() => setCurrentTrackIndex((currentTrackIndex + 1) % playlist.length)}
      />
    </div>
  );
}
