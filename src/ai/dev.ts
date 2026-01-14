import { config } from 'dotenv';
config();

// Ensure this is imported before any schemas are used.
import { ai } from '@/ai/genkit';

import '@/ai/flows/chat-assistant-flow.ts';
import '@/ai/flows/chat-assistant-save-properties.ts';
import '@/ai/flows/text-to-speech-flow.ts';
import '@/ai/tools/rag-tool.ts';
