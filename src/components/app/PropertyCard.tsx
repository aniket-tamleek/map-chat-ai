
"use client";

import Image from "next/image";
import { BedDouble, Bath, Ruler, Heart, Car } from "lucide-react";
import type { Property } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { useToast } from "@/hooks/use-toast";
import { savePropertyAndRespond } from "@/ai/flows/chat-assistant-save-properties";
import { useState } from "react";

interface PropertyCardProps {
  property: Property;
  isSelected: boolean;
  onSelect: () => void;
  onClick: () => void;
}

export function PropertyCard({
  property,
  isSelected,
  onSelect,
  onClick,
}: PropertyCardProps) {
  const { toast } = useToast();
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsSaved(true);
    toast({
      title: "Saving Property...",
      description: "Adding this property to your favorites.",
    });

    try {
      const result = await savePropertyAndRespond({
        propertyId: property.id,
        userId: "user-123", // mock user id
        userQuery: "User clicked the save button",
      });
      toast({
        title: "Property Saved!",
        description: result.response,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not save property.",
      });
      setIsSaved(false);
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onFocus={onSelect}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onClick();
        }
      }}
      className={cn(
        "bg-card border rounded-xl overflow-hidden text-left hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-300 w-full cursor-pointer",
        isSelected ? "ring-2 ring-primary shadow-lg" : "ring-0"
      )}
      aria-pressed={isSelected}
    >
      <div className="relative h-40 w-full">
        <Image
          src={property.images[0]}
          alt={`Image of ${property.address}`}
          fill
          className="object-cover"
          data-ai-hint="property exterior"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        <Button
          size="icon"
          variant="secondary"
          className="absolute top-2 right-2 h-8 w-8 rounded-full shadow-lg"
          onClick={handleSave}
          disabled={isSaved}
          aria-label={isSaved ? "Saved" : "Save property"}
        >
          <Heart
            className={cn(
              "h-4 w-4",
              isSaved
                ? "text-red-500 fill-red-500"
                : "text-secondary-foreground"
            )}
          />
        </Button>
      </div>
      <div className="p-4">
        <p className="font-semibold text-lg font-headline">
          {new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "QAR",
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
          }).format(property.price)}
        </p>
        <p className="text-muted-foreground text-sm truncate">
          {property.address}, {property.city}
        </p>
        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2 border-t pt-2">
          <div className="flex items-center gap-1.5">
            <BedDouble className="h-4 w-4" />
            <span>{property.bedrooms}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Bath className="h-4 w-4" />
            <span>{property.bathrooms}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Ruler className="h-4 w-4" />
            <span>{property.sqft.toLocaleString()} sqft</span>
          </div>
           <div className="flex items-center gap-1.5">
            <Car className="h-4 w-4" />
            <span>{property.parking}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
