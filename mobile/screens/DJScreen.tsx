import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Text, Button } from 'react-native-paper';
import Slider from '@react-native-community/slider';

export default function DJScreen() {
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
    <ScrollView style={styles.container}>
      {/* Decks */}
      <View style={styles.decksRow}>
        <Card style={[styles.deckCard, styles.deckA]}>
          <Card.Title title="Deck A" titleStyle={{ color: '#a855f7' }} />
          <Card.Content>
            <Button mode="outlined" icon="upload">
              Load Track
            </Button>
          </Card.Content>
        </Card>

        <Card style={[styles.deckCard, styles.deckB]}>
          <Card.Title title="Deck B" titleStyle={{ color: '#ec4899' }} />
          <Card.Content>
            <Button mode="outlined" icon="upload">
              Load Track
            </Button>
          </Card.Content>
        </Card>
      </View>

      {/* Crossfader */}
      <Card style={styles.card}>
        <Card.Title title="Crossfader" />
        <Card.Content>
          <View style={styles.crossfaderRow}>
            <Text style={styles.deckLabel}>A</Text>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={100}
              value={crossfade}
              onValueChange={setCrossfade}
              minimumTrackTintColor="#a855f7"
              maximumTrackTintColor="#ec4899"
            />
            <Text style={styles.deckLabel}>B</Text>
          </View>
          <Text style={styles.centerText}>
            {crossfade < 50
              ? `A: ${Math.round(100 - crossfade * 2)}%`
              : crossfade > 50
              ? `B: ${Math.round((crossfade - 50) * 2)}%`
              : 'Center'}
          </Text>
        </Card.Content>
      </Card>

      {/* Pitch & Tempo */}
      <Card style={styles.card}>
        <Card.Title title="Pitch & Tempo" />
        <Card.Content>
          <Text variant="bodyMedium">
            Pitch: {pitch > 0 ? '+' : ''}
            {pitch} semitones
          </Text>
          <Slider
            style={styles.slider}
            minimumValue={-12}
            maximumValue={12}
            step={1}
            value={pitch}
            onValueChange={setPitch}
            minimumTrackTintColor="#a855f7"
            maximumTrackTintColor="#4b5563"
          />

          <Text variant="bodyMedium" style={styles.controlLabel}>
            Tempo: {tempo}%
          </Text>
          <Slider
            style={styles.slider}
            minimumValue={50}
            maximumValue={150}
            value={tempo}
            onValueChange={setTempo}
            minimumTrackTintColor="#a855f7"
            maximumTrackTintColor="#4b5563"
          />

          <Button
            mode="contained"
            onPress={() => {
              setPitch(0);
              setTempo(100);
            }}
            style={styles.resetButton}
          >
            Reset
          </Button>
        </Card.Content>
      </Card>

      {/* Effects */}
      <Card style={styles.card}>
        <Card.Title title="Effects" />
        <Card.Content>
          <Text variant="bodyMedium">Reverb: {Math.round(reverb)}%</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={100}
            value={reverb}
            onValueChange={setReverb}
            minimumTrackTintColor="#a855f7"
            maximumTrackTintColor="#4b5563"
          />

          <Text variant="bodyMedium" style={styles.controlLabel}>
            Delay: {Math.round(delay)}%
          </Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={100}
            value={delay}
            onValueChange={setDelay}
            minimumTrackTintColor="#a855f7"
            maximumTrackTintColor="#4b5563"
          />

          <Text variant="bodyMedium" style={styles.controlLabel}>
            Distortion: {Math.round(distortion)}%
          </Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={100}
            value={distortion}
            onValueChange={setDistortion}
            minimumTrackTintColor="#a855f7"
            maximumTrackTintColor="#4b5563"
          />
        </Card.Content>
      </Card>

      {/* EQ */}
      <Card style={styles.card}>
        <Card.Title title="3-Band Equalizer" />
        <Card.Content>
          <View style={styles.eqRow}>
            <View style={styles.eqColumn}>
              <Text variant="bodySmall" style={styles.eqLabel}>
                Low
              </Text>
              <Text variant="bodySmall">
                {lowEQ > 0 ? '+' : ''}
                {lowEQ} dB
              </Text>
              <Slider
                style={styles.verticalSlider}
                minimumValue={-12}
                maximumValue={12}
                step={1}
                value={lowEQ}
                onValueChange={setLowEQ}
                minimumTrackTintColor="#a855f7"
                maximumTrackTintColor="#4b5563"
              />
            </View>

            <View style={styles.eqColumn}>
              <Text variant="bodySmall" style={styles.eqLabel}>
                Mid
              </Text>
              <Text variant="bodySmall">
                {midEQ > 0 ? '+' : ''}
                {midEQ} dB
              </Text>
              <Slider
                style={styles.verticalSlider}
                minimumValue={-12}
                maximumValue={12}
                step={1}
                value={midEQ}
                onValueChange={setMidEQ}
                minimumTrackTintColor="#a855f7"
                maximumTrackTintColor="#4b5563"
              />
            </View>

            <View style={styles.eqColumn}>
              <Text variant="bodySmall" style={styles.eqLabel}>
                High
              </Text>
              <Text variant="bodySmall">
                {highEQ > 0 ? '+' : ''}
                {highEQ} dB
              </Text>
              <Slider
                style={styles.verticalSlider}
                minimumValue={-12}
                maximumValue={12}
                step={1}
                value={highEQ}
                onValueChange={setHighEQ}
                minimumTrackTintColor="#a855f7"
                maximumTrackTintColor="#4b5563"
              />
            </View>
          </View>

          <Button
            mode="contained"
            onPress={() => {
              setLowEQ(0);
              setMidEQ(0);
              setHighEQ(0);
            }}
            style={styles.resetButton}
          >
            Reset EQ
          </Button>
        </Card.Content>
      </Card>

      {/* Info */}
      <Card style={styles.infoCard}>
        <Card.Content>
          <Text variant="bodySmall" style={styles.infoText}>
            💡 All modifications are non-destructive and work on copies of your
            original files.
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
  decksRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  deckCard: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  deckA: {
    borderColor: '#a855f7',
    borderWidth: 1,
  },
  deckB: {
    borderColor: '#ec4899',
    borderWidth: 1,
  },
  card: {
    marginBottom: 16,
    backgroundColor: '#1a1a1a',
  },
  slider: {
    width: '100%',
    height: 40,
    marginVertical: 8,
  },
  crossfaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deckLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 8,
  },
  centerText: {
    textAlign: 'center',
    marginTop: 8,
    color: '#9ca3af',
  },
  controlLabel: {
    marginTop: 16,
  },
  resetButton: {
    marginTop: 16,
    backgroundColor: '#a855f7',
  },
  eqRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 16,
  },
  eqColumn: {
    alignItems: 'center',
  },
  eqLabel: {
    marginBottom: 8,
    color: '#9ca3af',
  },
  verticalSlider: {
    width: 80,
    height: 120,
    marginTop: 8,
  },
  infoCard: {
    marginBottom: 16,
    backgroundColor: '#1e3a8a',
  },
  infoText: {
    color: '#93c5fd',
  },
});
