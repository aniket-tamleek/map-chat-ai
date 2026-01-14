"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export function FeedbackForm() {
    const { toast } = useToast();
    const [feedback, setFeedback] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!feedback.trim()) {
            toast({
                variant: "destructive",
                title: "Feedback is empty",
                description: "Please write some feedback before submitting.",
            });
            return;
        }
        
        // In a real app, you would send this to a server
        console.log("Feedback submitted:", feedback);
        
        toast({
            title: "Feedback Received!",
            description: "Thank you for helping us improve the assistant.",
        });
        setFeedback("");
    };

  return (
    <div className="p-4 h-full flex flex-col">
        <div className="mb-4">
            <h3 className="font-semibold font-headline text-lg">Provide Feedback</h3>
            <p className="text-sm text-muted-foreground">
                Help us improve the AI assistant by sharing your thoughts.
            </p>
        </div>
      <form onSubmit={handleSubmit} className="space-y-4 flex-grow flex flex-col">
        <div className="space-y-2 flex-grow flex flex-col">
          <Label htmlFor="feedback-textarea">Your Feedback</Label>
          <Textarea
            id="feedback-textarea"
            placeholder="What did you like or dislike? How can we do better?"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            className="flex-grow min-h-[150px]"
          />
        </div>
        <Button type="submit" className="w-full">Submit Feedback</Button>
      </form>
    </div>
  );
}
