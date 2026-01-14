import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {vertexAI} from '@genkit-ai/vertexai';

export const ai = genkit({
  plugins: [
    googleAI({
      projectId: process.env.GCP_PROJECT_ID,
    }),
    vertexAI({
      projectId: process.env.GCP_PROJECT_ID,
      location: 'us-central1',
    }),
  ],
  model: 'googleai/gemini-2.5-flash',
});
