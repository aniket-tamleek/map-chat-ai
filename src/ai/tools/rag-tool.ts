'use server';
/**
 * @fileOverview Defines a Genkit tool for querying a Vertex AI RAG Corpus.
 */
import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { GoogleAuth } from 'google-auth-library';

// 1. Setup Auth
// This reads GOOGLE_APPLICATION_CREDENTIALS from your .env automatically
const auth = new GoogleAuth();

// 2. Configuration
const PROJECT_ID = process.env.GCP_PROJECT_ID || 'tamleek-project'; 
const LOCATION = 'us-east4';
const CORPUS_ID = '4611686018427387904';

// 3. Define the Tool
export const ragTool = ai.defineTool(
  {
    name: 'searchKnowledgeBase',
    description: 'Searches a knowledge base of historical real estate data from the Ministry of Justice. Use this tool to answer questions about transaction history, prices, locations, and market trends.',
    inputSchema: z.object({
      query: z.string().describe('The user query to search for in the documents, e.g., "price per square foot in Umm Salal"'),
    }),
    outputSchema: z.string().describe('The relevant document snippets containing historical real estate data.'),
  },
  async ({ query }) => {
    if (!PROJECT_ID) {
        return "Error: GCP_PROJECT_ID is missing.";
    }

    try {
      console.log(`[RAG Tool] Searching corpus ${CORPUS_ID} for: "${query}"`);

      const client = await auth.getClient();
      const token = await client.getAccessToken();

      const endpoint = `https://${LOCATION}-aiplatform.googleapis.com/v1beta1/projects/${PROJECT_ID}/locations/${LOCATION}:retrieveContexts`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          vertexRagStore: {
            ragCorpora: [
              `projects/${PROJECT_ID}/locations/${LOCATION}/ragCorpora/${CORPUS_ID}`
            ]
          },
          query: {
            text: query,
            similarityTopK: 5 // Increased to 5 for better results
          }
        })
      });

      if (!response.ok) {
        const err = await response.text();
        console.error('RAG API Error:', err);
        return `Error from RAG API: ${err}`;
      }

      const data = await response.json();
      
      if (!data.contexts || !data.contexts.contexts) {
        return "No relevant documents found in the database.";
      }

      const snippets = data.contexts.contexts
        .map((ctx: any) => `[Content]: ${ctx.text}`)
        .join('\n\n');

      console.log('[RAG Tool] Returning snippets:', snippets);

      return snippets;

    } catch (error: any) {
      console.error('RAG Tool Exception:', error);
      return `System error: ${error.message}`;
    }
  }
);
