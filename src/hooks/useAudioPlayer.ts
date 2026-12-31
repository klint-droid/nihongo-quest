import { setAudioModeAsync, useAudioPlayer as useExpoAudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import { useCallback, useEffect, useRef, useState } from 'react';

import { useSettingsStore } from '@/stores/useSettingsStore';

export interface PlaySampleOptions {
  /** Override speed to ~0.6x for beginner listening drills */
  slow?: boolean;
  /** Optional remote mp3/m4a URL when backed by server audio assets */
  remoteUri?: string;
}

export interface LessonAudioState {
  isPlaying: boolean;
  lastPlayedLabel: string | null;
  playSample: (japaneseText: string, options?: PlaySampleOptions) => void;
  stop: () => void;
}

let cachedJapaneseVoiceId: string | null | undefined;

/**
 * Resolves and caches a single consistent `ja-JP` voice ID across the entire app
 * so Lessons, Flashcards, Listening, and Speaking always use the exact same Japanese voice.
 */
async function resolveJapaneseVoiceId(): Promise<string | undefined> {
  if (cachedJapaneseVoiceId !== undefined) {
    return cachedJapaneseVoiceId ?? undefined;
  }
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    const japaneseVoices = voices.filter((voice) =>
      voice.language.toLowerCase().startsWith('ja'),
    );
    const preferred =
      japaneseVoices.find((voice) => voice.language.toLowerCase() === 'ja-jp') ??
      japaneseVoices[0];
    cachedJapaneseVoiceId = preferred?.identifier ?? null;
    return cachedJapaneseVoiceId ?? undefined;
  } catch {
    cachedJapaneseVoiceId = null;
    return undefined;
  }
}

/**
 * Cleans punctuation/separators so TTS reads Japanese naturally (never saying "slash").
 */
function sanitizeJapaneseForSpeech(raw: string): string {
  return raw.replace(/\s*\/\s*/g, '、').trim();
}

/**
 * Plays real Japanese pronunciation audio right on device:
 * - Uses `expo-audio` when a `remoteUri` is supplied.
 * - Uses `expo-speech` with a pinned `ja-JP` voice ID everywhere in the app.
 */
export function useLessonAudio(): LessonAudioState {
  const soundEnabled = useSettingsStore((state) => state.soundEnabled);
  const player = useExpoAudioPlayer(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [lastPlayedLabel, setLastPlayedLabel] = useState<string | null>(null);
  const mountedRef = useRef(true);
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearFallbackTimer = useCallback(() => {
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    clearFallbackTimer();
    void Speech.stop().catch(() => {});
    try {
      player.pause();
    } catch {
      // Safe no-op when no audio file is loaded
    }
    if (mountedRef.current) {
      setIsPlaying(false);
    }
  }, [clearFallbackTimer, player]);

  useEffect(() => {
    mountedRef.current = true;
    void resolveJapaneseVoiceId();
    return () => {
      mountedRef.current = false;
      clearFallbackTimer();
      void Speech.stop().catch(() => {});
    };
  }, [clearFallbackTimer]);

  const playSample = useCallback(
    (japaneseText: string, options?: PlaySampleOptions) => {
      const cleaned = sanitizeJapaneseForSpeech(japaneseText);
      if (!cleaned) {
        return;
      }

      stop();
      setLastPlayedLabel(japaneseText.trim());

      if (!soundEnabled) {
        return;
      }

      setIsPlaying(true);

      void (async () => {
        try {
          await setAudioModeAsync({
            playsInSilentMode: true,
            allowsRecording: false,
          });
        } catch {
          // Proceed even if platform ignores audio mode switch
        }

        if (options?.remoteUri) {
          try {
            player.replace({ uri: options.remoteUri });
            player.play();
            fallbackTimerRef.current = setTimeout(() => {
              if (mountedRef.current) {
                setIsPlaying(false);
              }
            }, 3000);
            return;
          } catch {
            // Fall through to native Japanese TTS
          }
        }

        try {
          const voice = await resolveJapaneseVoiceId();
          Speech.speak(cleaned, {
            language: 'ja-JP',
            voice,
            rate: options?.slow ? 0.58 : 0.88,
            pitch: 1.0,
            onDone: () => {
              clearFallbackTimer();
              if (mountedRef.current) {
                setIsPlaying(false);
              }
            },
            onStopped: () => {
              clearFallbackTimer();
              if (mountedRef.current) {
                setIsPlaying(false);
              }
            },
            onError: () => {
              clearFallbackTimer();
              if (mountedRef.current) {
                setIsPlaying(false);
              }
            },
          });

          fallbackTimerRef.current = setTimeout(() => {
            if (mountedRef.current) {
              setIsPlaying(false);
            }
          }, 5000);
        } catch {
          if (mountedRef.current) {
            setIsPlaying(false);
          }
        }
      })();
    },
    [clearFallbackTimer, player, soundEnabled, stop],
  );

  return { isPlaying, lastPlayedLabel, playSample, stop };
}
