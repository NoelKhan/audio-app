'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Music,
  Search,
  Upload,
  Folder,
  MoreVertical,
  Play,
  Plus,
  Clock,
  Heart,
  Grid,
  List,
  Filter,
  ChevronDown,
} from 'lucide-react';

interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  bpm: number;
  genre: string;
  addedDate: string;
  favorite: boolean;
}

export default function LibraryPage() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent');

  const tracks: Track[] = [
    {
      id: '1',
      title: 'Midnight Drive',
      artist: 'Synthwave Dreams',
      album: 'Neon Nights',
      duration: '4:32',
      bpm: 120,
      genre: 'Synthwave',
      addedDate: '2 days ago',
      favorite: true,
    },
    {
      id: '2',
      title: 'Bass Drop',
      artist: 'DJ Thunder',
      album: 'Club Bangers Vol. 1',
      duration: '3:45',
      bpm: 128,
      genre: 'EDM',
      addedDate: '1 week ago',
      favorite: false,
    },
    {
      id: '3',
      title: 'Chill Vibes',
      artist: 'Lo-Fi Master',
      album: 'Study Beats',
      duration: '5:21',
      bpm: 85,
      genre: 'Lo-Fi',
      addedDate: '2 weeks ago',
      favorite: true,
    },
    {
      id: '4',
      title: 'Summer Festival',
      artist: 'Electric Soul',
      album: 'Festival Anthems',
      duration: '6:10',
      bpm: 140,
      genre: 'Trance',
      addedDate: '3 weeks ago',
      favorite: false,
    },
    {
      id: '5',
      title: 'Deep House Journey',
      artist: 'Night Owl',
      album: 'Afterhours',
      duration: '7:25',
      bpm: 122,
      genre: 'Deep House',
      addedDate: '1 month ago',
      favorite: true,
    },
    {
      id: '6',
      title: 'Retrowave Runner',
      artist: 'Synthwave Dreams',
      album: 'Neon Nights',
      duration: '4:15',
      bpm: 118,
      genre: 'Synthwave',
      addedDate: '1 month ago',
      favorite: false,
    },
    {
      id: '7',
      title: 'Techno Pulse',
      artist: 'Dark Factory',
      album: 'Underground Sessions',
      duration: '8:02',
      bpm: 135,
      genre: 'Techno',
      addedDate: '2 months ago',
      favorite: false,
    },
    {
      id: '8',
      title: 'Ambient Dreams',
      artist: 'Clouds',
      album: 'Skyline',
      duration: '9:45',
      bpm: 70,
      genre: 'Ambient',
      addedDate: '2 months ago',
      favorite: true,
    },
  ];

  const genres = ['All', 'EDM', 'Synthwave', 'Lo-Fi', 'Trance', 'Deep House', 'Techno', 'Ambient'];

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
              <Link href="/library" className="text-purple-400">
                Library
              </Link>
              <Link href="/playlists" className="text-gray-400 hover:text-white">
                Playlists
              </Link>
              <Link href="/effects" className="text-gray-400 hover:text-white">
                Effects
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold">Music Library</h1>
            <p className="text-gray-400">{tracks.length} tracks in your collection</p>
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg transition-all">
              <Upload className="h-4 w-4" />
              Import Music
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-all">
              <Folder className="h-4 w-4" />
              Add Folder
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-gray-900/50 rounded-xl p-4 mb-6 border border-gray-800">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tracks, artists, albums..."
                className="w-full pl-10 pr-4 py-2 bg-black/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
              />
            </div>
            <div className="flex gap-2">
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="appearance-none px-4 py-2 pr-8 bg-black/50 border border-gray-700 rounded-lg text-white focus:outline-none cursor-pointer"
                >
                  <option value="recent">Recently Added</option>
                  <option value="title">Title A-Z</option>
                  <option value="artist">Artist A-Z</option>
                  <option value="bpm">BPM</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
              <div className="flex bg-gray-800 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded ${viewMode === 'list' ? 'bg-purple-600' : 'hover:bg-gray-700'}`}
                >
                  <List className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded ${viewMode === 'grid' ? 'bg-purple-600' : 'hover:bg-gray-700'}`}
                >
                  <Grid className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Genre Tags */}
          <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
            {genres.map((genre) => (
              <button
                key={genre}
                className="px-3 py-1 bg-gray-800 hover:bg-gray-700 rounded-full text-sm whitespace-nowrap transition-all"
              >
                {genre}
              </button>
            ))}
          </div>
        </div>

        {/* Tracks List */}
        {viewMode === 'list' ? (
          <div className="bg-gray-900/50 rounded-xl border border-gray-800 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800 text-gray-400 text-sm">
                  <th className="px-4 py-3 text-left w-12">#</th>
                  <th className="px-4 py-3 text-left">Title</th>
                  <th className="px-4 py-3 text-left hidden md:table-cell">Album</th>
                  <th className="px-4 py-3 text-left hidden lg:table-cell">Genre</th>
                  <th className="px-4 py-3 text-center hidden lg:table-cell">BPM</th>
                  <th className="px-4 py-3 text-right">
                    <Clock className="h-4 w-4 inline" />
                  </th>
                  <th className="px-4 py-3 w-12"></th>
                </tr>
              </thead>
              <tbody>
                {tracks.map((track, index) => (
                  <tr
                    key={track.id}
                    className="border-b border-gray-800/50 hover:bg-gray-800/50 transition-all group cursor-pointer"
                  >
                    <td className="px-4 py-3">
                      <span className="group-hover:hidden text-gray-500">{index + 1}</span>
                      <Play className="h-4 w-4 hidden group-hover:block text-purple-400" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded flex items-center justify-center text-lg">
                          🎵
                        </div>
                        <div>
                          <p className="font-medium flex items-center gap-2">
                            {track.title}
                            {track.favorite && <Heart className="h-4 w-4 text-pink-400 fill-current" />}
                          </p>
                          <p className="text-gray-400 text-sm">{track.artist}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-400 hidden md:table-cell">{track.album}</td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className="px-2 py-1 bg-gray-800 rounded text-xs">{track.genre}</span>
                    </td>
                    <td className="px-4 py-3 text-center text-gray-400 hidden lg:table-cell">{track.bpm}</td>
                    <td className="px-4 py-3 text-right text-gray-400">{track.duration}</td>
                    <td className="px-4 py-3">
                      <button className="p-1 hover:bg-gray-700 rounded opacity-0 group-hover:opacity-100 transition-all">
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {tracks.map((track) => (
              <div
                key={track.id}
                className="bg-gray-900/50 rounded-xl p-4 border border-gray-800 hover:border-purple-500/50 transition-all cursor-pointer group"
              >
                <div className="aspect-square bg-gradient-to-br from-purple-500/30 to-pink-500/30 rounded-lg flex items-center justify-center text-5xl mb-4 relative">
                  🎵
                  <button className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-all rounded-lg">
                    <Play className="h-12 w-12 text-white" />
                  </button>
                </div>
                <h3 className="font-medium truncate">{track.title}</h3>
                <p className="text-gray-400 text-sm truncate">{track.artist}</p>
                <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                  <span>{track.bpm} BPM</span>
                  <span>{track.duration}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
