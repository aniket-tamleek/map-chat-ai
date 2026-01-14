"use client";

import Image from "next/image";
import { BedDouble, Bath, Ruler, Heart, Building, Calendar, Car } from "lucide-react";
import type { Property } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { useToast } from "@/hooks/use-toast";
import { savePropertyAndRespond } from "@/ai/flows/chat-assistant-save-properties";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface PropertyDetailModalProps {
  property: Property;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function PropertyDetailModal({
  property,
  isOpen,
  onOpenChange,
}: PropertyDetailModalProps) {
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
        userQuery: "User clicked the save button from the details modal",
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
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl p-0">
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="p-2">
            <Carousel className="w-full">
              <CarouselContent>
                {property.images.map((img, index) => (
                  <CarouselItem key={index}>
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg">
                      <Image
                        src={img}
                        alt={`View ${index + 1} of ${property.address}`}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 50vw"
                        data-ai-hint="property interior"
                      />
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="left-2" />
              <CarouselNext className="right-2" />
            </Carousel>
          </div>
          <div className="flex flex-col p-6">
            <DialogHeader className="text-left">
              <DialogTitle className="font-headline text-2xl lg:text-3xl">
                {new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "QAR",
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0,
                }).format(property.price)}
              </DialogTitle>
              <DialogDescription>
                {property.address}, {property.city}, {property.state} {property.zip}
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground my-4">
              <Badge variant="secondary" className="py-1 px-2.5">
                {property.type}
              </Badge>
              <div className="flex items-center gap-1.5">
                <BedDouble className="h-4 w-4" />
                <span>{property.bedrooms} beds</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Bath className="h-4 w-4" />
                <span>{property.bathrooms} baths</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Ruler className="h-4 w-4" />
                <span>{property.sqft.toLocaleString()} sqft</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Car className="h-4 w-4" />
                <span>{property.parking} parking</span>
              </div>
               <div className="flex items-center gap-1.5">
                <Building className="h-4 w-4" />
                <span>Floor {property.floor}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                <span>Listed: {new Date(property.listingDate).toLocaleDateString()}</span>
              </div>
            </div>

            <p className="text-sm text-foreground/80 flex-grow mb-4">
              {property.description}
            </p>
            
            <div className="text-xs text-muted-foreground space-y-1 border-t pt-3">
              <p>Agent: {property.agentName} ({property.agency})</p>
              <p>Contact: {property.agentPhone}</p>
            </div>

            <Button onClick={handleSave} disabled={isSaved} className="mt-4 w-full" size="lg">
              <Heart
                className={cn(
                  "h-5 w-5 mr-2",
                  isSaved
                    ? "text-red-400 fill-red-400"
                    : "text-primary-foreground"
                )}
              />
              {isSaved ? "Saved to Favorites" : "Save to Favorites"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
