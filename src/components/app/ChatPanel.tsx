"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChatAssistant } from "./ChatAssistant";
import { FeedbackForm } from "./FeedbackForm";
import type { Property } from "@/lib/types";
import { FilterState } from "./FilterPanel";
import { ChatWithAssistantOutput } from "@/ai/flows/schemas";

interface ChatPanelProps {
  selectedProperty: Property | null;
  onAssistantResponse: (response: Partial<ChatWithAssistantOutput>) => void;
  properties: Property[];
  currentFilters: FilterState;
  currentSorting: { sortBy: string; sortOrder: string; };
}

export function ChatPanel({ selectedProperty, onAssistantResponse, properties, currentFilters, currentSorting }: ChatPanelProps) {
  return (
    <div className="h-full flex flex-col">
      <Tabs defaultValue="chat" className="h-full flex flex-col">
        <div className="p-2 border-b">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="chat">Assistant</TabsTrigger>
            <TabsTrigger value="feedback">Feedback</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="chat" className="flex-grow overflow-hidden mt-0">
          <ChatAssistant 
            selectedProperty={selectedProperty} 
            onAssistantResponse={onAssistantResponse}
            properties={properties}
            currentFilters={currentFilters}
            currentSorting={currentSorting}
          />
        </TabsContent>
        <TabsContent value="feedback" className="flex-grow overflow-hidden mt-0">
          <FeedbackForm />
        </TabsContent>
      </Tabs>
    </div>
  );
}
