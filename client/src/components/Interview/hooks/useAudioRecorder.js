import { useState, useRef, useCallback } from 'react';

/**
 * Convert audio buffer to WAV format
 * @param {Float32Array[]} audioChunks - Array of audio data chunks
 * @param {number} sampleRate - Sample rate of the audio
 * @returns {Blob} - WAV blob
 */
const convertToWav = (audioChunks, sampleRate) => {
  // Combine all chunks into a single buffer
  const totalLength = audioChunks.reduce((acc, chunk) => acc + chunk.length, 0);
  const audioData = new Float32Array(totalLength);
  let offset = 0;
  for (const chunk of audioChunks) {
    audioData.set(chunk, offset);
    offset += chunk.length;
  }
  
  // Convert Float32 to Int16
  const numChannels = 1;
  const bitsPerSample = 16;
  const bytesPerSample = bitsPerSample / 8;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = audioData.length * bytesPerSample;
  const headerSize = 44;
  const totalSize = headerSize + dataSize;
  
  const buffer = new ArrayBuffer(totalSize);
  const view = new DataView(buffer);
  
  // Write WAV header
  const writeString = (offset, str) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };
  
  writeString(0, 'RIFF');
  view.setUint32(4, totalSize - 8, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // fmt chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);
  
  // Write audio data as Int16
  let dataOffset = headerSize;
  for (let i = 0; i < audioData.length; i++) {
    const sample = Math.max(-1, Math.min(1, audioData[i]));
    const int16Sample = sample < 0 ? sample * 32768 : sample * 32767;
    view.setInt16(dataOffset, int16Sample, true);
    dataOffset += 2;
  }
  
  return new Blob([buffer], { type: 'audio/wav' });
};

/**
 * Custom hook for audio recording with per-question recording support
 * Records audio responses for each interview question separately in WAV format
 */
export function useAudioRecorder() {
  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [recordings, setRecordings] = useState({}); // { questionIndex: { blob, url, duration } }
  const [error, setError] = useState(null); // Error state for recording issues

  // Refs for Web Audio API based recording
  const audioContextRef = useRef(null);
  const sourceNodeRef = useRef(null);
  const processorNodeRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  const currentRecordingInfoRef = useRef(null);
  const sampleRateRef = useRef(44100);
  
  const startRecording = useCallback(async (stream, questionIndex, maxDuration = 120, questionId) => {
    if (!stream) {
      setError('No media stream available');
      return false;
    }

    try {
      // Stop any existing recording
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        await audioContextRef.current.close();
      }

      // Store recording info for when we stop
      currentRecordingInfoRef.current = {
        questionIndex,
        questionId,
        startTime: new Date().toISOString(),
      };

      // Extract only audio tracks for audio-only recording
      const audioTracks = stream.getAudioTracks();
      if (audioTracks.length === 0) {
        setError('No audio track available in stream');
        return false;
      }
      
      // Create a new stream with only audio tracks
      const audioOnlyStream = new MediaStream(audioTracks);

      // Create AudioContext for recording raw PCM data
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      audioContextRef.current = audioContext;
      sampleRateRef.current = audioContext.sampleRate;
      
      // Create source from stream
      const source = audioContext.createMediaStreamSource(audioOnlyStream);
      sourceNodeRef.current = source;
      
      // Create ScriptProcessor for capturing audio data
      const bufferSize = 4096;
      const processor = audioContext.createScriptProcessor(bufferSize, 1, 1);
      processorNodeRef.current = processor;
      
      audioChunksRef.current = [];
      
      processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        // Clone the data since the buffer will be reused
        audioChunksRef.current.push(new Float32Array(inputData));
      };
      
      // Connect nodes
      source.connect(processor);
      processor.connect(audioContext.destination);

      setIsRecording(true);
      setRecordingDuration(0);
      setError(null);

      // Start duration timer
      timerRef.current = setInterval(() => {
        setRecordingDuration(prev => {
          const newDuration = prev + 1;
          if (newDuration >= maxDuration) {
            clearInterval(timerRef.current);
          }
          return newDuration;
        });
      }, 1000);

      return true;
    } catch (err) {
      console.error('Start recording error:', err);
      setError(err.message);
      return false;
    }
  }, []);


  const stopRecording = useCallback(async () => {
    if (!audioContextRef.current || !isRecording) return;
    
    const recordingInfo = currentRecordingInfoRef.current;
    const sampleRate = sampleRateRef.current;
    
    // Disconnect nodes
    if (processorNodeRef.current) {
      processorNodeRef.current.disconnect();
    }
    if (sourceNodeRef.current) {
      sourceNodeRef.current.disconnect();
    }
    
    // Convert to WAV
    const wavBlob = convertToWav(audioChunksRef.current, sampleRate);
    
    // Store recording with questionId
    setRecordings(prev => ({
      ...prev,
      [recordingInfo.questionIndex]: {
        questionId: recordingInfo.questionId,
        questionIndex: recordingInfo.questionIndex,
        blob: wavBlob,
        duration: recordingDuration,
        startTime: recordingInfo.startTime,
        endTime: new Date().toISOString(),
        mimeType: 'audio/wav',
      }
    }));
    
    // Cleanup
    audioChunksRef.current = [];
    currentRecordingInfoRef.current = null;
    
    // Close audio context
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      await audioContextRef.current.close();
    }
    audioContextRef.current = null;
    
    setIsRecording(false);
    
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, [isRecording, recordingDuration]);

  const deleteRecording = useCallback((questionIndex) => {
    setRecordings(prev => {
      const updated = { ...prev };
      delete updated[questionIndex];
      return updated;
    });
  }, []);

  const hasRecording = useCallback((questionIndex) => {
    return !!recordings[questionIndex];
  }, [recordings]);

  const getAllRecordings = useCallback(() => {
    return Object.values(recordings);
  }, [recordings]);

  /**
   * Get recordings formatted for backend submission
   * Returns { audioFiles: Blob[], map: string[] } where map contains question IDs in order
   */
  const getRecordingsForSubmission = useCallback(() => {
    // Sort recordings by questionIndex to maintain order
    const sortedRecordings = Object.values(recordings).sort(
      (a, b) => a.questionIndex - b.questionIndex
    );
    
    // Extract audio blobs and question IDs in the same order
    const audioFiles = sortedRecordings.map(rec => rec.blob);
    const map = sortedRecordings.map(rec => rec.questionId);
    
    return { audioFiles, map };
  }, [recordings]);

  const cleanup = useCallback(() => {
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
    }
    if (processorNodeRef.current) {
      processorNodeRef.current.disconnect();
    }
    if (sourceNodeRef.current) {
      sourceNodeRef.current.disconnect();
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    audioChunksRef.current = [];
    setRecordings({});
    setIsRecording(false);
    setRecordingDuration(0);
  }, []);

  return {
    // State
    isRecording,
    recordingDuration,
    recordings,
    error,
    // Methods
    startRecording,
    stopRecording,
    deleteRecording,
    hasRecording,
    getAllRecordings,
    getRecordingsForSubmission,
    cleanup
  };
}

export default useAudioRecorder;
