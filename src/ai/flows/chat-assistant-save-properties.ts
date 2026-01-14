'use server';
/**
 * @fileOverview An AI agent to save properties and tailor responses based on saved properties.
 *
 * - savePropertyAndRespond - A function that handles saving a property and responding to the user.
 */

import {ai} from '@/ai/genkit';
import {
  SavePropertyAndRespondInput,
  SavePropertyAndRespondInputSchema,
  SavePropertyAndRespondOutput,
  SavePropertyAndRespondOutputSchema,
} from './schemas';


export async function savePropertyAndRespond(input: SavePropertyAndRespondInput): Promise<SavePropertyAndRespondOutput> {
  return savePropertyAndRespondFlow(input);
}

const savePropertyPrompt = ai.definePrompt({
  name: 'savePropertyPrompt',
  input: {schema: SavePropertyAndRespondInputSchema},
  output: {schema: SavePropertyAndRespondOutputSchema},
  prompt: `You are a helpful real estate assistant. The user has indicated they want to save a property with ID {{{propertyId}}}. The user ID is {{{userId}}}.

  The user's query was: {{{userQuery}}}

Acknowledge that the property has been saved and offer helpful information or answer the query.

Response:`, // Make sure that LLM does not include anything else but just the response
});

const savePropertyAndRespondFlow = ai.defineFlow(
  {
    name: 'savePropertyAndRespondFlow',
    inputSchema: SavePropertyAndRespondInputSchema,
    outputSchema: SavePropertyAndRespondOutputSchema,
  },
  async input => {
    // TODO: Save the property to Firestore using a service function.
    //import { saveProperty } from "@/services/property-service";
    //await saveProperty(input.propertyId, input.userId);

    const {output} = await savePropertyPrompt(input);
    return output!;
  }
);
