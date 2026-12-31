import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { useCallback, useEffect, useRef, useState } from 'react';

export interface VoiceRecorderState {
  isRecording: boolean;
  isPlayingBack: boolean;
  recordedUri: string | null;
  recordingDurationMs: number;
  lastRecordingDurationMs: number;
  liveMeterLevel: number;
  waveformSamples: number[];
  errorMessage: string | null;
  startRecording: () => Promise<boolean>;
  stopRecording: () => Promise<void>;
  playRecording: () => Promise<void>;
  clearRecording: () => void;
}

function normalizeDbToLevel(db: number | undefined): number {
  if (typeof db !== 'number' || Number.isNaN(db)) {
    return 0.16;
  }
  // Typical speech metering ranges from -60 dB (quiet) to -4 dB (loud)
  const clamped = Math.max(-55, Math.min(-2, db));
  return Math.max(0.14, Math.min(1, (clamped + 55) / 53));
}

const METERED_HIGH_QUALITY = {
  ...RecordingPresets.HIGH_QUALITY,
  isMeteringEnabled: true,
};

/**
 * Real microphone recording + loudspeaker playback hook powered by `expo-audio`.
 * Captures real dB metering samples so the UI can visualize the learner's voice
 * waveform side-by-side against the native Japanese pacing guide.
 */
export function useVoiceRecorder(): VoiceRecorderState {
  const recorder = useAudioRecorder(METERED_HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder, 120);
  const playbackPlayer = useAudioPlayer(null);

  const [recordedUri, setRecordedUri] = useState<string | null>(null);
  const [lastRecordingDurationMs, setLastRecordingDurationMs] = useState(0);
  const [isPlayingBack, setIsPlayingBack] = useState(false);
  const [waveformSamples, setWaveformSamples] = useState<number[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const samplesRef = useRef<number[]>([]);

  const liveMeterLevel = normalizeDbToLevel(recorderState.metering);

  // Collect real amplitude samples while recording
  useEffect(() => {
    if (!recorderState.isRecording) {
      return;
    }
    const level = normalizeDbToLevel(recorderState.metering);
    const next = [...samplesRef.current, level].slice(-48);
    samplesRef.current = next;
    setWaveformSamples(next);
  }, [recorderState.durationMillis, recorderState.isRecording, recorderState.metering]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      try {
        playbackPlayer.pause();
      } catch {
        // Safe cleanup
      }
    };
  }, [playbackPlayer]);

  const startRecording = useCallback(async (): Promise<boolean> => {
    setErrorMessage(null);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    try {
      playbackPlayer.pause();
    } catch {
      // Safe no-op
    }
    setIsPlayingBack(false);
    samplesRef.current = [];
    setWaveformSamples([]);
    setLastRecordingDurationMs(0);

    try {
      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) {
        setErrorMessage('Microphone permission is needed to record your voice.');
        return false;
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });

      await recorder.prepareToRecordAsync();
      recorder.record();
      setRecordedUri(null);
      return true;
    } catch {
      setErrorMessage('Could not start the microphone on this device.');
      return false;
    }
  }, [playbackPlayer, recorder]);

  const stopRecording = useCallback(async (): Promise<void> => {
    const measuredDuration = recorderState.durationMillis;
    try {
      await recorder.stop();
      const uri = recorder.uri;
      if (uri) {
        setRecordedUri(uri);
        setLastRecordingDurationMs(measuredDuration);
      }
      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });
    } catch {
      setErrorMessage('Could not save your recording.');
    }
  }, [recorder, recorderState.durationMillis]);

  const playRecording = useCallback(async (): Promise<void> => {
    if (!recordedUri) {
      return;
    }
    setErrorMessage(null);
    try {
      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });
      playbackPlayer.replace({ uri: recordedUri });
      playbackPlayer.play();
      setIsPlayingBack(true);

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      const durationMs = Math.max(1200, (lastRecordingDurationMs || 2500) + 400);
      timerRef.current = setTimeout(() => {
        setIsPlayingBack(false);
        timerRef.current = null;
      }, durationMs);
    } catch {
      setIsPlayingBack(false);
      setErrorMessage('Could not play back your recording.');
    }
  }, [lastRecordingDurationMs, playbackPlayer, recordedUri]);

  const clearRecording = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    try {
      playbackPlayer.pause();
    } catch {
      // Safe no-op
    }
    samplesRef.current = [];
    setWaveformSamples([]);
    setLastRecordingDurationMs(0);
    setIsPlayingBack(false);
    setRecordedUri(null);
    setErrorMessage(null);
  }, [playbackPlayer]);

  return {
    isRecording: recorderState.isRecording,
    isPlayingBack,
    recordedUri,
    recordingDurationMs: recorderState.durationMillis,
    lastRecordingDurationMs,
    liveMeterLevel,
    waveformSamples,
    errorMessage,
    startRecording,
    stopRecording,
    playRecording,
    clearRecording,
  };
}
