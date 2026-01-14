// hooks/useSpeechRecognition.ts
'use client';
import { useState, useEffect, useRef, useCallback } from 'react';

interface SpeechRecognitionOptions {
  onTranscriptChanged?: (transcript: string) => void;
}

export function useSpeechRecognition(options: SpeechRecognitionOptions = {}) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('Speech recognition not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcriptPart = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
            finalTranscript += transcriptPart;
        } else {
          interimTranscript += transcriptPart;
        }
      }
      const newTranscript = finalTranscript || interimTranscript;
      setTranscript(newTranscript);
      if (options.onTranscriptChanged) {
        options.onTranscriptChanged(newTranscript);
      }
    };

    recognition.onstart = () => {
      setIsListening(true);
    };
    
    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };
    
    recognitionRef.current = recognition;

    return () => {
        recognitionRef.current?.abort();
    }
  }, [options.onTranscriptChanged]);

  const startListening = useCallback(() => {
    if (recognitionRef.current && !isListening) {
      setTranscript('');
      options.onTranscriptChanged?.('');
      recognitionRef.current.start();
    }
  }, [isListening, options.onTranscriptChanged]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  }, [isListening]);

  return { isListening, transcript, startListening, stopListening };
}
