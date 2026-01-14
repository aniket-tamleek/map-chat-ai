"use client";

import { useState, useRef, useEffect, useTransition, useMemo } from "react";
import { Bot, User, Send, Loader2, MessageSquarePlus } from "lucide-react";
import { chatWithAssistant } from "@/ai/flows/chat-assistant-flow";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { Property } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { FilterState } from "./FilterPanel";
import { ChatWithAssistantOutput } from "@/ai/flows/schemas";
import { textToSpeech } from "@/ai/flows/text-to-speech-flow";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { Mic } from "../icons/Mic";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  showFeedbackPrompt?: boolean;
}

interface ChatAssistantProps {
  selectedProperty: Property | null;
  onAssistantResponse: (response: Partial<ChatWithAssistantOutput>) => void;
  properties: Property[];
  currentFilters: FilterState;
  currentSorting: { sortBy: string; sortOrder: string; };
}

export function ChatAssistant({ selectedProperty, onAssistantResponse, properties, currentFilters, currentSorting }: ChatAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const {
    isListening,
    transcript,
    startListening,
    stopListening,
  } = useSpeechRecognition({
    onTranscriptChanged: setInput,
  });

  const uniqueCommunities = useMemo(() => [...new Set(properties.map(p => p.community))], [properties]);
  const uniquePropertyTypes = useMemo(() => [...new Set(properties.map(p => p.type))], [properties]);

  useEffect(() => {
    if (selectedProperty) {
      setMessages([
        {
          id: Date.now(),
          role: "assistant",
          content: `Hi there! I can answer any questions you have about ${selectedProperty.address}, or help you find other properties. What would you like to do?`,
        },
      ]);
    } else {
        setMessages([
            {
              id: Date.now(),
              role: "assistant",
              content: `Hello! I can help you find your next property. What are you looking for? You can also select a property from the list or map, and I can answer your questions about it.`,
            },
          ]);
    }
  }, [selectedProperty]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [messages]);

  const handleChatSubmit = (text: string, isVoice: boolean) => {
    if (!text.trim() || isPending) return;
  
    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      content: text,
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
  
    startTransition(async () => {
      try {
        const propertyDetails = selectedProperty
          ? JSON.stringify(selectedProperty)
          : "No property is currently selected.";
          
        const assistantResponse = await chatWithAssistant({
          propertyDetails,
          userInquiry: text,
          availableCommunities: uniqueCommunities,
          availablePropertyTypes: uniquePropertyTypes,
          currentFilters: JSON.stringify(currentFilters),
          currentSorting: JSON.stringify(currentSorting),
        });
  
        onAssistantResponse(assistantResponse);
  
        const assistantMessage: Message = {
          id: Date.now() + 1,
          role: "assistant",
          content: assistantResponse.answer,
          showFeedbackPrompt: assistantResponse.shouldRequestFeedback,
        };
        setMessages((prev) => [...prev, assistantMessage]);

        // Text-to-speech only for voice input
        if(isVoice) {
          const audioDataUri = await textToSpeech(assistantResponse.answer);
          if (audioDataUri) {
            if (audioRef.current) {
              audioRef.current.src = audioDataUri;
              audioRef.current.play().catch(e => console.error("Audio playback failed:", e));
            }
          }
        }
  
      } catch (error) {
        console.error("Chat assistant error:", error);
        toast({
          variant: "destructive",
          title: "An error occurred",
          description: "The assistant could not respond. Please try again.",
        });
        setMessages((prev) => prev.filter(m => m.id !== userMessage.id)); 
      }
    });
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    handleChatSubmit(input, false);
  };
  
  const handleMicPress = () => {
    if (!isListening) {
      startListening();
    }
  };

  const handleMicRelease = () => {
    if (isListening) {
      stopListening();
      if (transcript.trim()) {
        handleChatSubmit(transcript, true);
      }
    }
  };

  return (
    <div className="h-full flex flex-col">
      <ScrollArea className="flex-grow p-4" ref={scrollAreaRef}>
        <div className="space-y-6">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "flex gap-3",
                message.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              {message.role === "assistant" && (
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    <Bot className="h-5 w-5" />
                  </AvatarFallback>
                </Avatar>
              )}
              <div
                className={cn(
                  "rounded-xl px-4 py-2 max-w-[80%]",
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted"
                )}
              >
                <p className="text-sm">{message.content}</p>
                {message.showFeedbackPrompt && (
                  <Button variant="link" size="sm" className="p-0 h-auto mt-2 text-xs text-muted-foreground/80">
                    <MessageSquarePlus className="h-3 w-3 mr-1" />
                    Was this helpful? Give feedback
                  </Button>
                )}
              </div>
              {message.role === "user" && (
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-secondary text-secondary-foreground">
                    <User className="h-5 w-5" />
                  </AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}
          {isPending && (
            <div className="flex gap-3">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary text-primary-foreground">
                    <Bot className="h-5 w-5" />
                </AvatarFallback>
              </Avatar>
              <div className="rounded-xl px-4 py-3 bg-muted flex items-center">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
      <div className="p-4 border-t bg-card">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isListening ? "Listening..." : "Ask to filter or sort properties..."}
            disabled={isPending}
          />
          <Button 
            type="button" 
            size="icon" 
            onMouseDown={handleMicPress}
            onMouseUp={handleMicRelease}
            onTouchStart={handleMicPress}
            onTouchEnd={handleMicRelease}
            variant={isListening ? "destructive" : "outline"}
          >
            <Mic className="h-4 w-4" />
            <span className="sr-only">{isListening ? 'Stop listening' : 'Start listening'}</span>
          </Button>
          <Button type="submit" size="icon" disabled={isPending || !input.trim()}>
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span className="sr-only">Send</span>
          </Button>
        </form>
      </div>
      <audio ref={audioRef} className="hidden" />
    </div>
  );
}
