import { apiClient } from '@/services/api/client';

export interface ChunkAssessmentScore {
  text: string;
  status: 'matched' | 'close' | 'missed';
  score: number;
}

export interface SpeakingAssessmentResult {
  overallScore: number;
  accuracyScore: number;
  fluencyScore: number;
  xpAwarded: number;
  heardText?: string;
  chunks: ChunkAssessmentScore[];
}

export interface SpeakingAttemptResponse {
  attemptsCount: number;
  xpAwarded: number;
  totalXp: number;
}

export const speakingApi = {
  async getStatus(): Promise<{ groqConfigured: boolean }> {
    const { data } = await apiClient.get<{ groqConfigured: boolean }>('/speaking/status');
    return data;
  },

  async recordAttempt(promptId: string, pacingScore?: number): Promise<SpeakingAttemptResponse> {
    const { data } = await apiClient.post<SpeakingAttemptResponse>('/speaking/attempts', {
      promptId,
      pacingScore: pacingScore ?? null,
    });
    return data;
  },

  async assessRecording(params: {
    promptId: string;
    expectedJapanese: string;
    audioUri: string;
  }): Promise<SpeakingAssessmentResult> {
    const formData = new FormData();
    formData.append('promptId', params.promptId);
    formData.append('expectedJapanese', params.expectedJapanese);

    const filePayload = {
      uri: params.audioUri,
      name: 'recording.m4a',
      type: 'audio/m4a',
    } as unknown as Blob;
    formData.append('audio', filePayload);

    const { data } = await apiClient.post<SpeakingAssessmentResult>('/speaking/assess', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 25000,
    });
    return data;
  },
};
