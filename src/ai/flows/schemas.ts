/**
 * @fileOverview Shared Zod schemas and TypeScript types for AI flows.
 */

import { z } from 'zod';

// For chat-assistant-flow.ts
export const FilterSchema = z.object({
  priceRange: z.array(z.number()).optional().describe('The desired price range. [min, max].'),
  areaRange: z.array(z.number()).optional().describe('The desired area in square meters. [min, max].'),
  bedrooms: z.string().optional().describe('The desired number of bedrooms (e.g., "1", "2", "Studio").'),
  propertyType: z.string().optional().describe('The desired property type.'),
  community: z.string().optional().describe('The desired community or neighborhood.'),
  status: z.string().optional().describe('The desired property status.'),
  furnishing: z.string().optional().describe('The desired furnishing status.'),
}).describe("A set of filters to apply to the property search. Only include a field if the user explicitly mentions it.");

export const SortingSchema = z.object({
    sortBy: z.enum(['price', 'sqft', 'listingDate']).describe("The field to sort the properties by. Use 'sqft' for area/size requests and 'listingDate' for recency/newest requests."),
    sortOrder: z.enum(['asc', 'desc']).describe("The order to sort in: 'asc' for ascending/lowest-first, 'desc' for descending/highest-first."),
  }).describe("The sorting criteria to apply to the property list.");

export const ChatWithAssistantInputSchema = z.object({
  propertyDetails: z.string().describe('JSON string of details about the currently selected property. "No property is currently selected." if none is selected.'),
  userInquiry: z.string().describe('The user\'s message or question.'),
  availableCommunities: z.array(z.string()).describe('A list of available communities to choose from.'),
  availablePropertyTypes: z.array(z.string()).describe('A list of available property types to choose from.'),
  currentFilters: z.string().describe('JSON string of the current filters applied.'),
  currentSorting: z.string().describe('JSON string of the current sorting applied.'),
});
export type ChatWithAssistantInput = z.infer<typeof ChatWithAssistantInputSchema>;

export const ChatWithAssistantOutputSchema = z.object({
  answer: z.string().describe('The assistant\'s response to the user.'),
  filters: FilterSchema.nullable().describe('The filter object to be applied, or null if no filters were requested.'),
  sorting: SortingSchema.nullable().describe('The sorting object to be applied, or null if no sorting was requested.'),
  shouldRequestFeedback: z.boolean().describe('Whether or not to request feedback from the user.'),
});
export type ChatWithAssistantOutput = z.infer<typeof ChatWithAssistantOutputSchema>;


// For chat-assistant-save-properties.ts
export const SavePropertyAndRespondInputSchema = z.object({
  propertyId: z.string().describe('The ID of the property to save.'),
  userId: z.string().describe('The ID of the user saving the property.'),
  userQuery: z.string().describe('The user query related to saving the property.'),
});
export type SavePropertyAndRespondInput = z.infer<typeof SavePropertyAndRespondInputSchema>;

export const SavePropertyAndRespondOutputSchema = z.object({
  response: z.string().describe('The AI assistant response to the user.'),
});
export type SavePropertyAndRespondOutput = z.infer<typeof SavePropertyAndRespondOutputSchema>;
