import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Card, Text, Button, IconButton, TextInput } from 'react-native-paper';

const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const DRUM_PADS = [
  'Kick',
  'Snare',
  'Hi-Hat',
  'Clap',
  'Tom 1',
  'Tom 2',
  'Crash',
  'Ride',
];

export default function CreatorScreen() {
  const [isRecording, setIsRecording] = useState(false);
  const [octave, setOctave] = useState(4);
  const [bpm, setBpm] = useState('120');

  return (
    <ScrollView style={styles.container}>
      {/* Recording Controls */}
      <Card style={styles.recordCard}>
        <Card.Content>
          <View style={styles.recordRow}>
            <Button
              mode="contained"
              icon={isRecording ? 'stop' : 'record'}
              onPress={() => setIsRecording(!isRecording)}
              buttonColor={isRecording ? '#dc2626' : '#a855f7'}
              style={styles.recordButton}
            >
              {isRecording ? 'Stop Recording' : 'Start Recording'}
            </Button>
            <Text variant="bodySmall" style={styles.recordStatus}>
              {isRecording ? '● REC' : 'Ready'}
            </Text>
          </View>

          <View style={styles.exportRow}>
            <Button mode="outlined" icon="content-save" style={styles.exportButton}>
              Save
            </Button>
            <Button mode="outlined" icon="download" style={styles.exportButton}>
              Export
            </Button>
          </View>
        </Card.Content>
      </Card>

      {/* Piano */}
      <Card style={styles.card}>
        <Card.Title title="Virtual Piano" />
        <Card.Content>
          <View style={styles.octaveControls}>
            <Text variant="bodyMedium">Octave: {octave}</Text>
            <View style={styles.octaveButtons}>
              <Button
                mode="contained-tonal"
                onPress={() => setOctave(Math.max(0, octave - 1))}
                disabled={octave === 0}
              >
                -
              </Button>
              <Button
                mode="contained-tonal"
                onPress={() => setOctave(Math.min(8, octave + 1))}
                disabled={octave === 8}
              >
                +
              </Button>
            </View>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.piano}>
              {NOTES.map((note) => {
                const isBlackKey = note.includes('#');
                return (
                  <TouchableOpacity
                    key={`${note}${octave}`}
                    style={[
                      styles.pianoKey,
                      isBlackKey ? styles.blackKey : styles.whiteKey,
                    ]}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.noteLabel,
                        isBlackKey && styles.noteLabelBlack,
                      ]}
                    >
                      {note}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </Card.Content>
      </Card>

      {/* Drum Pads */}
      <Card style={styles.card}>
        <Card.Title title="Drum Pads" />
        <Card.Content>
          <View style={styles.drumGrid}>
            {DRUM_PADS.map((pad, index) => (
              <TouchableOpacity
                key={pad}
                style={styles.drumPad}
                activeOpacity={0.7}
              >
                <Text variant="titleLarge" style={styles.drumPadNumber}>
                  {index + 1}
                </Text>
                <Text variant="bodySmall" style={styles.drumPadLabel}>
                  {pad}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card.Content>
      </Card>

      {/* Sequencer */}
      <Card style={styles.card}>
        <Card.Title title="Step Sequencer" />
        <Card.Content>
          <View style={styles.sequencerControls}>
            <View style={styles.bpmControl}>
              <Text variant="bodyMedium">BPM:</Text>
              <TextInput
                mode="outlined"
                value={bpm}
                onChangeText={setBpm}
                keyboardType="numeric"
                style={styles.bpmInput}
              />
            </View>
            <IconButton icon="play" size={24} iconColor="#a855f7" />
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.sequencer}>
              {['Kick', 'Snare', 'Hi-Hat', 'Clap'].map((instrument) => (
                <View key={instrument} style={styles.sequencerRow}>
                  <Text variant="bodySmall" style={styles.instrumentLabel}>
                    {instrument}
                  </Text>
                  <View style={styles.steps}>
                    {Array.from({ length: 16 }).map((_, step) => (
                      <TouchableOpacity
                        key={step}
                        style={[
                          styles.step,
                          step % 4 === 0 && styles.stepAccent,
                        ]}
                        activeOpacity={0.7}
                      />
                    ))}
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>
        </Card.Content>
      </Card>

      {/* Info */}
      <Card style={styles.infoCard}>
        <Card.Content>
          <Text variant="bodySmall" style={styles.infoText}>
            🎹 Create music with virtual instruments. Record and export your
            creations!
          </Text>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    padding: 16,
  },
  recordCard: {
    marginBottom: 16,
    backgroundColor: '#1a1a1a',
    borderColor: '#dc2626',
    borderWidth: 1,
  },
  recordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  recordButton: {
    flex: 1,
    marginRight: 12,
  },
  recordStatus: {
    color: '#dc2626',
  },
  exportRow: {
    flexDirection: 'row',
    gap: 8,
  },
  exportButton: {
    flex: 1,
  },
  card: {
    marginBottom: 16,
    backgroundColor: '#1a1a1a',
  },
  octaveControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  octaveButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  piano: {
    flexDirection: 'row',
    height: 120,
  },
  pianoKey: {
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 8,
    borderWidth: 1,
    borderColor: '#374151',
  },
  whiteKey: {
    width: 40,
    height: 120,
    backgroundColor: '#f3f4f6',
  },
  blackKey: {
    width: 30,
    height: 80,
    backgroundColor: '#1f2937',
    marginLeft: -15,
    marginRight: -15,
    zIndex: 1,
  },
  noteLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  noteLabelBlack: {
    color: '#f3f4f6',
  },
  drumGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  drumPad: {
    width: '23%',
    aspectRatio: 1,
    backgroundColor: '#374151',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4b5563',
  },
  drumPadNumber: {
    fontWeight: 'bold',
    color: '#a855f7',
  },
  drumPadLabel: {
    marginTop: 4,
    color: '#9ca3af',
  },
  sequencerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  bpmControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bpmInput: {
    width: 80,
    height: 40,
  },
  sequencer: {
    gap: 8,
  },
  sequencerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  instrumentLabel: {
    width: 60,
    color: '#9ca3af',
  },
  steps: {
    flexDirection: 'row',
    gap: 4,
  },
  step: {
    width: 32,
    height: 32,
    backgroundColor: '#262626',
    borderRadius: 4,
  },
  stepAccent: {
    backgroundColor: '#374151',
  },
  infoCard: {
    marginBottom: 16,
    backgroundColor: '#581c87',
  },
  infoText: {
    color: '#e9d5ff',
  },
});
