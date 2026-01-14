"use client";

import type { Property } from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PropertyCard } from "./PropertyCard";

interface PropertyListingsPanelProps {
  properties: Property[];
  selectedProperty: Property | null;
  onSelectProperty: (property: Property) => void;
  onCardClick: (property: Property) => void;
}

export function PropertyListingsPanel({
  properties,
  selectedProperty,
  onSelectProperty,
  onCardClick,
}: PropertyListingsPanelProps) {
  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b">
        <h2 className="text-xl font-headline font-semibold">
          Properties For You
        </h2>
        <p className="text-sm text-muted-foreground">
          Showing {properties.length} available properties
        </p>
      </div>
      <ScrollArea className="flex-grow">
        {properties.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 p-4">
            {properties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                isSelected={selectedProperty?.id === property.id}
                onSelect={() => onSelectProperty(property)}
                onClick={() => onCardClick(property)}
              />
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-muted-foreground p-8 text-center">No properties match your current filters. Try adjusting them to see more results.</p>
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
