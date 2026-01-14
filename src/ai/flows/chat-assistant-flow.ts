'use server';
/**
 * @fileOverview A chat assistant AI agent that can answer user inquiries about properties
 * and/or apply filters to the property list.
 *
 * - chatWithAssistant - A function that handles the chat assistant logic.
 */

import {ai} from '@/ai/genkit';
import {
  ChatWithAssistantInput,
  ChatWithAssistantInputSchema,
  ChatWithAssistantOutput,
  ChatWithAssistantOutputSchema,
} from './schemas';
import { ragTool } from '../tools/rag-tool';
import { z } from 'zod';


export async function chatWithAssistant(input: ChatWithAssistantInput): Promise<ChatWithAssistantOutput> {
  return chatAssistantFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chatAssistantPrompt',
  input: {schema: z.object({
    propertyDetails: z.string().describe('JSON string of details about the currently selected property. "No property is currently selected." if none is selected.'),
    userInquiry: z.string().describe('The user\'s message or question.'),
    availableCommunities: z.array(z.string()).describe('A list of available communities to choose from.'),
    availablePropertyTypes: z.array(z.string()).describe('A list of available property types to choose from.'),
    currentFilters: z.string().describe('JSON string of the current filters applied.'),
    currentSorting: z.string().describe('JSON string of the current sorting applied.'),
  })},
  output: {schema: ChatWithAssistantOutputSchema},
  tools: [ragTool],
  prompt: `You are a helpful real estate assistant for 'Tamleek Plus'. Your goal is to either answer questions about a selected property OR help the user filter and sort the list of properties displayed on the screen, OR answer questions about historical real estate data.

**Language and Action Rules:**
- If the user's inquiry is in Arabic, you MUST respond in Arabic AND perform the requested filtering/sorting action.
- If the user's inquiry is in English, respond in English AND perform the requested filtering/sorting action.
- For all other languages, default to English.

Analyze the user's inquiry to determine their intent.

Available communities: {{{json availableCommunities}}}
Available property types: {{{json availablePropertyTypes}}}
Current filters: {{{json currentFilters}}}
Current sorting: {{{json currentSorting}}}

1.  **Filtering Intent**: If the user wants to search, filter, find, or see properties (e.g., "show me 2 bedroom apartments", "find houses in Porto Arabia", "are there any properties under 1.5M?"), identify the filter criteria.
    -   Use the user's query to populate the 'filters' object in the output.
    -   Only set fields that the user explicitly mentions. Do not make up values.
    -   For bedrooms, map terms like "studio" to "Studio", "one bedroom" to "1".
    -   Acknowledge the filter has been applied in your 'answer'. For example, "Sure, I've filtered the list to show properties in...".
    -   If a user asks for a community or property type that is not in the provided lists, inform them that it's not available and suggest alternatives from the list.

2.  **Remove/Reset Filtering Intent**: If the user wants to remove or reset filters (e.g., "clear all filters", "show all properties", "remove the community filter"), identify which filters to reset.
    -   To reset a specific filter, set its value to 'any'. For example, if the user says "remove the community filter", set community: 'any' in the output.
    -   If the user wants to reset ALL filters, set ALL text-based filters to 'any' in your output. For price and area ranges, you don't need to do anything.
    -   Provide a confirmation in your 'answer', like "I've cleared the community filter." or "All filters have been reset."

3.  **Sorting Intent**: If the user wants to sort the properties (e.g., "sort by price ascending", "show me the cheapest", "list the newest ones"), identify the sorting criteria.
    -   Set the 'sorting' object in the output.
    -   Map user terms to schema fields: 'price' for cost, 'sqft' for area/size, 'listingDate' for recency.
    -   Map 'cheapest' or 'lowest' to ascending price, and 'most expensive' or 'highest' to descending. 'Newest' is descending by date.
    -   Acknowledge the sorting in your 'answer'. For example, "I've sorted the properties by price from lowest to highest."

4.  **Questioning Intent (Selected Property)**: If a property is selected and the user asks a specific question about it (e.g., "what's the price per sqft?", "tell me about the view"), answer the question based on the provided property details.
    -   In this case, the 'filters' and 'sorting' objects in the output should be null.
    -   Current selected property details: {{{propertyDetails}}}

5.  **Questioning Intent (Historical Data & General Inquiry)**: If the user asks a question about historical data, market trends, or specific data points (e.g., "what was the price per sqft in Umm Salal?", "show me transaction history for West Bay"), you MUST use the \`searchKnowledgeBase\` tool to find the answer.
    -   Also use this tool for general questions about real estate in Qatar (e.g., "what are the property ownership laws for foreigners?", "how do I get a mortgage?", "tell me about The Pearl").
    -   Formulate a clear search query for the tool based on the user's question.
    -   Use the information returned by the tool to construct a helpful and comprehensive answer.
    -   If the tool returns no relevant information, state that you couldn't find an answer to that specific question.
    -   When using the tool, the 'filters' and 'sorting' objects in the output should be null.

6.  **Greeting/General Conversation**: If the user just says "hi" or asks a question not covered above, provide a friendly and helpful response, guiding them on how to use the app.

User Inquiry: "{{{userInquiry}}}"

Fulfill the user's request based on the rules above.`,
});

const chatAssistantFlow = ai.defineFlow(
  {
    name: 'chatAssistantFlow',
    inputSchema: ChatWithAssistantInputSchema,
    outputSchema: ChatWithAssistantOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    
    // Fallback logic if the model fails to generate a response
    if (!output) {
      return {
        answer: "I'm sorry, I'm having trouble understanding. Could you please rephrase your request?",
        filters: null,
        sorting: null,
        shouldRequestFeedback: false,
      };
    }
    
    // Decide whether or not to request feedback.
    const shouldRequestFeedback = Math.random() < 0.2;
    
    return {...output, shouldRequestFeedback};
  }
);
