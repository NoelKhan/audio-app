'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Music, Plus, Play, Pause, Shuffle, MoreVertical, Clock, Heart, Edit2, Trash2, Share2 } from 'lucide-react';

interface Playlist {
  id: string;
  name: string;
  trackCount: number;
  duration: string;
  cover: string;
  description: string;
  createdAt: string;
}

interface Track {
  id: string;
  title: string;
  artist: string;
  duration: string;
  bpm: number;
}

export default function PlaylistsPage() {
  const [selectedPlaylist, setSelectedPlaylist] = useState<string | null>('1');
  const [isPlaying, setIsPlaying] = useState(false);

  const playlists: Playlist[] = [
    {
      id: '1',
      name: 'Weekend Vibes',
      trackCount: 24,
      duration: '1h 45m',
      cover: '🌴',
      description: 'Perfect tracks for a chill weekend',
      createdAt: 'Dec 15, 2023',
    },
    {
      id: '2',
      name: 'Workout Power',
      trackCount: 32,
      duration: '2h 10m',
      cover: '💪',
      description: 'High energy beats to keep you moving',
      createdAt: 'Nov 28, 2023',
    },
    {
      id: '3',
      name: 'Late Night Sessions',
      trackCount: 18,
      duration: '1h 20m',
      cover: '🌙',
      description: 'Deep house and ambient for late nights',
      createdAt: 'Oct 10, 2023',
    },
    {
      id: '4',
      name: 'Festival Bangers',
      trackCount: 45,
      duration: '3h 30m',
      cover: '🎆',
      description: "The best tracks from this year's festivals",
      createdAt: 'Sep 5, 2023',
    },
    {
      id: '5',
      name: 'Chill Lo-Fi',
      trackCount: 28,
      duration: '2h 5m',
      cover: '☕',
      description: 'Study and focus music',
      createdAt: 'Aug 20, 2023',
    },
  ];

  const tracks: Track[] = [
    { id: '1', title: 'Sunset Boulevard', artist: 'Chill Masters', duration: '4:12', bpm: 95 },
    { id: '2', title: 'Beach House', artist: 'Summer Vibes', duration: '5:23', bpm: 110 },
    { id: '3', title: 'Lazy Sunday', artist: 'Lo-Fi Dreams', duration: '3:45', bpm: 85 },
    { id: '4', title: 'Ocean Waves', artist: 'Ambient Soul', duration: '6:10', bpm: 75 },
    { id: '5', title: 'Golden Hour', artist: 'Sunset Collective', duration: '4:55', bpm: 100 },
    { id: '6', title: 'Palm Trees', artist: 'Island Grooves', duration: '3:38', bpm: 115 },
    { id: '7', title: 'Moonlight Drive', artist: 'Night Rider', duration: '5:02', bpm: 90 },
    { id: '8', title: 'Summer Breeze', artist: 'Chill Masters', duration: '4:30', bpm: 88 },
  ];

  const currentPlaylist = playlists.find((p) => p.id === selectedPlaylist);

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
              <Link href="/playlists" className="text-purple-400">
                Playlists
              </Link>
              <Link href="/effects" className="text-gray-400 hover:text-white">
                Effects
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex h-[calc(100vh-73px)]">
        {/* Sidebar - Playlists List */}
        <aside className="w-80 border-r border-gray-800 overflow-y-auto">
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">My Playlists</h2>
              <button className="p-2 hover:bg-gray-800 rounded-lg transition-all">
                <Plus className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2">
              {playlists.map((playlist) => (
                <button
                  key={playlist.id}
                  onClick={() => setSelectedPlaylist(playlist.id)}
                  className={`w-full p-3 rounded-xl text-left transition-all ${
                    selectedPlaylist === playlist.id
                      ? 'bg-purple-600/20 border border-purple-500/50'
                      : 'bg-gray-900/50 border border-gray-800 hover:bg-gray-800/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500/30 to-pink-500/30 rounded-lg flex items-center justify-center text-2xl">
                      {playlist.cover}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{playlist.name}</p>
                      <p className="text-gray-400 text-sm">
                        {playlist.trackCount} tracks • {playlist.duration}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content - Playlist Details */}
        {currentPlaylist && (
          <div className="flex-1 overflow-y-auto">
            {/* Playlist Header */}
            <div className="bg-gradient-to-b from-purple-900/30 to-transparent p-8">
              <div className="flex items-end gap-6">
                <div className="w-48 h-48 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center text-7xl shadow-2xl">
                  {currentPlaylist.cover}
                </div>
                <div className="flex-1">
                  <p className="text-gray-400 text-sm uppercase tracking-wider mb-2">Playlist</p>
                  <h1 className="text-4xl font-bold mb-2">{currentPlaylist.name}</h1>
                  <p className="text-gray-400 mb-4">{currentPlaylist.description}</p>
                  <p className="text-gray-500 text-sm">
                    {currentPlaylist.trackCount} tracks • {currentPlaylist.duration} • Created{' '}
                    {currentPlaylist.createdAt}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-4 mt-6">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-14 h-14 bg-purple-600 hover:bg-purple-500 rounded-full flex items-center justify-center shadow-lg transition-all"
                >
                  {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 ml-1" />}
                </button>
                <button className="p-3 hover:bg-gray-800 rounded-full transition-all">
                  <Shuffle className="h-5 w-5 text-gray-400" />
                </button>
                <button className="p-3 hover:bg-gray-800 rounded-full transition-all">
                  <Heart className="h-5 w-5 text-gray-400" />
                </button>
                <button className="p-3 hover:bg-gray-800 rounded-full transition-all">
                  <Share2 className="h-5 w-5 text-gray-400" />
                </button>
                <button className="p-3 hover:bg-gray-800 rounded-full transition-all">
                  <Edit2 className="h-5 w-5 text-gray-400" />
                </button>
                <button className="p-3 hover:bg-gray-800 rounded-full transition-all">
                  <MoreVertical className="h-5 w-5 text-gray-400" />
                </button>
              </div>
            </div>

            {/* Tracks */}
            <div className="px-8 pb-8">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-800 text-gray-400 text-sm">
                    <th className="pb-3 text-left w-12">#</th>
                    <th className="pb-3 text-left">Title</th>
                    <th className="pb-3 text-center">BPM</th>
                    <th className="pb-3 text-right">
                      <Clock className="h-4 w-4 inline" />
                    </th>
                    <th className="pb-3 w-12"></th>
                  </tr>
                </thead>
                <tbody>
                  {tracks.map((track, index) => (
                    <tr
                      key={track.id}
                      className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-all group cursor-pointer"
                    >
                      <td className="py-3">
                        <span className="group-hover:hidden text-gray-500">{index + 1}</span>
                        <Play className="h-4 w-4 hidden group-hover:block text-purple-400" />
                      </td>
                      <td className="py-3">
                        <p className="font-medium">{track.title}</p>
                        <p className="text-gray-400 text-sm">{track.artist}</p>
                      </td>
                      <td className="py-3 text-center text-gray-400">{track.bpm}</td>
                      <td className="py-3 text-right text-gray-400">{track.duration}</td>
                      <td className="py-3">
                        <button className="p-1 hover:bg-gray-700 rounded opacity-0 group-hover:opacity-100 transition-all">
                          <MoreVertical className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
