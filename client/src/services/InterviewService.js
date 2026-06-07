import axios from "axios";

const BASE_URL = "http://localhost:3000";

/**
 * Fetches interview questions from the backend
 * @param {string} applicationId - The application ID
 * @param {string} token - Authorization token
 * @returns {Promise<{message: string, interviewQuestions: Array<{audioUrl: string, question: string, _id: string}>}>}
 */
export const getInterviewQuestions = async (applicationId, token) => {
  try {
    const response = await axios.get(
      `${BASE_URL}/application/interview/${applicationId}`,
      {
        headers: {
          Authorization: `${token}`,
        },
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error getting interview questions:", error);
    throw error;
  }
};

/**
 * Plays an audio file from a URL
 * @param {string} audioUrl - The URL of the audio file to play
 * @returns {Promise<void>} - Resolves when audio finishes playing
 */
export const playQuestionAudio = (audioUrl) => {
  return new Promise((resolve, reject) => {
    const audio = new Audio(audioUrl);
    
    audio.onended = () => {
      resolve();
    };
    
    audio.onerror = (error) => {
      console.error("Error playing audio:", error);
      reject(error);
    };
    
    audio.oncanplaythrough = () => {
      audio.play().catch(reject);
    };
    
    audio.load();
  });
};

/**
 * Requests an ad-hoc interview audio clip from the backend
 * @param {string} text - Prompt text to synthesize
 * @param {string} token - Authorization token
 * @param {string | null} applicationId - Optional application ID for file naming
 * @returns {Promise<{audioUrl: string}>}
 */
export const generateInterviewPromptAudio = async (text, token, applicationId = null) => {
  try {
    const response = await axios.post(
      `${BASE_URL}/application/interview/audio`,
      { text, applicationId },
      {
        headers: {
          Authorization: `${token}`,
          'Content-Type': 'application/json',
        },
        withCredentials: true,
      }
    );

    return response.data;
  } catch (error) {
    console.error('Error generating interview prompt audio:', error);
    throw error;
  }
};

/**
 * Creates an audio player instance for interview questions
 * Provides control over audio playback with event callbacks
 */
export class InterviewAudioPlayer {
  constructor() {
    this.audio = null;
    this.isPlaying = false;
    this.onPlayStart = null;
    this.onPlayEnd = null;
    this.onError = null;
    this.onAudioElement = null;
  }

  /**
   * Play audio from URL
   * @param {string} audioUrl - The URL of the audio file
   * @returns {Promise<void>}
   */
  play(audioUrl) {
    return new Promise((resolve, reject) => {
      // Stop any existing audio
      this.stop();
      
      this.audio = new Audio(audioUrl);
      this.audio.crossOrigin = 'anonymous';
      this.isPlaying = false;

      if (this.onAudioElement) {
        this.onAudioElement(this.audio, audioUrl);
      }

      this.audio.oncanplaythrough = () => {
        this.isPlaying = true;
        if (this.onPlayStart) this.onPlayStart(audioUrl);
        this.audio.play().catch((err) => {
          this.isPlaying = false;
          if (this.onError) this.onError(err);
          reject(err);
        });
      };

      this.audio.onended = () => {
        this.isPlaying = false;
        if (this.onPlayEnd) this.onPlayEnd();
        resolve();
      };

      this.audio.onerror = (error) => {
        this.isPlaying = false;
        if (this.onError) this.onError(error);
        reject(error);
      };

      this.audio.load();
    });
  }

  /**
   * Stop current audio playback
   */
  stop() {
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.audio = null;
      this.isPlaying = false;
      if (this.onAudioElement) this.onAudioElement(null, null);
    }
  }

  /**
   * Get current playback status
   * @returns {boolean}
   */
  getIsPlaying() {
    return this.isPlaying;
  }

  /**
   * Cleanup resources
   */
  cleanup() {
    this.stop();
    this.onPlayStart = null;
    this.onPlayEnd = null;
    this.onError = null;
    this.onAudioElement = null;
  }
}

export const submitInterviewEvaluation = async (
  applicationId,
  videoBlob,
  audioFiles,
  map,
  token
) => {
  try {
    const formData = new FormData();
    
    // Append the cheating detection video
    formData.append("video", videoBlob, "interview_video.avi");
    
    // Append all audio files with .wav extension
    audioFiles.forEach((audioFile, index) => {
      formData.append("audioFiles", audioFile, `audio_${index}.wav`);
    });
    
    // Append the map as JSON string (array of question IDs)
    formData.append("map", JSON.stringify(map));

    const response = await axios.post(
      `${BASE_URL}/application/interview/evaluate/${applicationId}`,
      formData,
      {
        headers: {
          Authorization: `${token}`,
          "Content-Type": "multipart/form-data",
        },
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error submitting interview evaluation:", error);
    throw error;
  }
};

export const getInterviewResults = async (applicationId, token) => {
  try {
    const response = await axios.get(
      `${BASE_URL}/application/interview/result/${applicationId}`,
      {
        headers: {
          Authorization: `${token}`,
        },
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error getting interview results:", error);
    throw error;
  }
};