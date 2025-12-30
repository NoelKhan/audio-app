import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { Button, Card, IconButton, Text, ProgressBar } from 'react-native-paper';
import { Audio } from 'expo-av';
import * as DocumentPicker from 'expo-document-picker';
import Slider from '@react-native-community/slider';

type Track = {
  id: string;
  name: string;
  uri: string;
};

export default function PlayerScreen() {
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playlist, setPlaylist] = useState<Track[]>([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1.0);

  useEffect(() => {
    return sound
      ? () => {
          sound.unloadAsync();
        }
      : undefined;
  }, [sound]);

  const pickAudio = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'audio/*',
        multiple: true,
      });

      if (result.assets && result.assets.length > 0) {
        const newTracks: Track[] = result.assets.map((asset, index) => ({
          id: `${Date.now()}-${index}`,
          name: asset.name,
          uri: asset.uri,
        }));
        setPlaylist([...playlist, ...newTracks]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick audio file');
    }
  };

  const playTrack = async (index: number) => {
    if (sound) {
      await sound.unloadAsync();
    }

    const track = playlist[index];
    if (!track) return;

    try {
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: track.uri },
        { shouldPlay: true, volume },
        onPlaybackStatusUpdate
      );
      setSound(newSound);
      setCurrentTrackIndex(index);
      setIsPlaying(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to play track');
    }
  };

  const onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      setPosition(status.positionMillis);
      setDuration(status.durationMillis);
      setIsPlaying(status.isPlaying);

      if (status.didJustFinish) {
        playNext();
      }
    }
  };

  const togglePlayPause = async () => {
    if (!sound) {
      if (playlist.length > 0) {
        await playTrack(currentTrackIndex);
      }
      return;
    }

    if (isPlaying) {
      await sound.pauseAsync();
    } else {
      await sound.playAsync();
    }
  };

  const playNext = () => {
    if (currentTrackIndex < playlist.length - 1) {
      playTrack(currentTrackIndex + 1);
    }
  };

  const playPrevious = () => {
    if (currentTrackIndex > 0) {
      playTrack(currentTrackIndex - 1);
    }
  };

  const handleVolumeChange = async (value: number) => {
    setVolume(value);
    if (sound) {
      await sound.setVolumeAsync(value);
    }
  };

  const formatTime = (millis: number) => {
    const totalSeconds = Math.floor(millis / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const currentTrack = playlist[currentTrackIndex];

  return (
    <View style={styles.container}>
      <Card style={styles.uploadCard}>
        <Card.Content>
          <Button
            mode="contained"
            icon="upload"
            onPress={pickAudio}
            style={styles.uploadButton}
          >
            Import Audio Files
          </Button>
        </Card.Content>
      </Card>

      {currentTrack && (
        <Card style={styles.playerCard}>
          <Card.Content>
            <View style={styles.albumArt}>
              <IconButton icon="music" size={60} iconColor="#a855f7" />
            </View>
            <Text variant="headlineSmall" style={styles.trackName}>
              {currentTrack.name}
            </Text>
            <Text variant="bodyMedium" style={styles.artistName}>
              Unknown Artist
            </Text>

            <ProgressBar
              progress={duration > 0 ? position / duration : 0}
              color="#a855f7"
              style={styles.progressBar}
            />
            <View style={styles.timeRow}>
              <Text variant="bodySmall">{formatTime(position)}</Text>
              <Text variant="bodySmall">{formatTime(duration)}</Text>
            </View>

            <View style={styles.controls}>
              <IconButton
                icon="skip-previous"
                size={32}
                onPress={playPrevious}
                disabled={currentTrackIndex === 0}
              />
              <IconButton
                icon={isPlaying ? 'pause-circle' : 'play-circle'}
                size={64}
                iconColor="#a855f7"
                onPress={togglePlayPause}
              />
              <IconButton
                icon="skip-next"
                size={32}
                onPress={playNext}
                disabled={currentTrackIndex === playlist.length - 1}
              />
            </View>

            <View style={styles.volumeControl}>
              <IconButton icon="volume-high" size={24} />
              <Slider
                style={styles.volumeSlider}
                minimumValue={0}
                maximumValue={1}
                value={volume}
                onValueChange={handleVolumeChange}
                minimumTrackTintColor="#a855f7"
                maximumTrackTintColor="#4b5563"
              />
              <Text variant="bodySmall">{Math.round(volume * 100)}%</Text>
            </View>
          </Card.Content>
        </Card>
      )}

      <Card style={styles.playlistCard}>
        <Card.Title title="Playlist" />
        <Card.Content>
          {playlist.length === 0 ? (
            <Text style={styles.emptyText}>
              No tracks in playlist. Import some audio files!
            </Text>
          ) : (
            <FlatList
              data={playlist}
              keyExtractor={(item) => item.id}
              renderItem={({ item, index }) => (
                <Card
                  style={[
                    styles.trackItem,
                    index === currentTrackIndex && styles.activeTrack,
                  ]}
                  onPress={() => playTrack(index)}
                >
                  <Card.Content style={styles.trackContent}>
                    <View style={styles.trackNumber}>
                      <Text variant="bodyMedium">{index + 1}</Text>
                    </View>
                    <Text variant="bodyMedium" style={styles.trackNameInList}>
                      {item.name}
                    </Text>
                  </Card.Content>
                </Card>
              )}
            />
          )}
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    padding: 16,
  },
  uploadCard: {
    marginBottom: 16,
    backgroundColor: '#1a1a1a',
  },
  uploadButton: {
    backgroundColor: '#a855f7',
  },
  playerCard: {
    marginBottom: 16,
    backgroundColor: '#1a1a1a',
  },
  albumArt: {
    alignItems: 'center',
    marginVertical: 20,
  },
  trackName: {
    textAlign: 'center',
    marginBottom: 4,
  },
  artistName: {
    textAlign: 'center',
    color: '#9ca3af',
    marginBottom: 20,
  },
  progressBar: {
    marginVertical: 16,
    height: 4,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 16,
  },
  volumeControl: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  volumeSlider: {
    flex: 1,
    marginHorizontal: 8,
  },
  playlistCard: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  emptyText: {
    textAlign: 'center',
    color: '#6b7280',
    paddingVertical: 32,
  },
  trackItem: {
    marginBottom: 8,
    backgroundColor: '#262626',
  },
  activeTrack: {
    backgroundColor: '#7c3aed',
  },
  trackContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trackNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#404040',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  trackNameInList: {
    flex: 1,
  },
});
