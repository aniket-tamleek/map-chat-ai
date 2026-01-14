"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Property } from "@/lib/types";
import { useMemo } from "react";
import { ScrollArea } from "../ui/scroll-area";

export interface FilterState {
  priceRange: [number, number];
  areaRange: [number, number];
  bedrooms: string;
  propertyType: string;
  community: string;
  status: string;
  furnishing: string;
}

interface FilterPanelProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  properties: Property[];
}

export function FilterPanel({
  isOpen,
  onOpenChange,
  filters,
  onFiltersChange,
  properties,
}: FilterPanelProps) {
  const { 
    maxPrice, 
    maxArea,
    propertyTypes, 
    bedroomOptions,
    communities,
    statuses,
    furnishingOptions
  } = useMemo(() => {
    if (properties.length === 0) {
      return { 
        maxPrice: 3000000, 
        maxArea: 500,
        propertyTypes: [], 
        bedroomOptions: [],
        communities: [],
        statuses: [],
        furnishingOptions: []
      };
    }
    const maxP = Math.max(...properties.map((p) => p.price));
    const maxA = Math.max(...properties.map((p) => p.sqft));
    const types = [...new Set(properties.map((p) => p.type))];
    const beds = [...new Set(properties.map(p => p.bedrooms.toString()))].sort((a, b) => {
        if (a === 'Studio') return -1;
        if (b === 'Studio') return 1;
        const numA = parseInt(a.replace('+', ''));
        const numB = parseInt(b.replace('+', ''));
        return numA - numB;
    });
    const comms = [...new Set(properties.map(p => p.community))];
    const stats = [...new Set(properties.map(p => p.status.includes('Rented') ? 'Rented' : 'Available'))];
    const furns = [...new Set(properties.map(p => p.furnishing))];
    
    return { 
      maxPrice: maxP, 
      maxArea: maxA,
      propertyTypes: types, 
      bedroomOptions: beds,
      communities: comms,
      statuses: stats,
      furnishingOptions: furns
    };
  }, [properties]);


  const handleFilterChange = (key: keyof FilterState, value: any) => {
    onFiltersChange({ ...filters, [key]: value });
  };
  
  const handleReset = () => {
    onFiltersChange({
      priceRange: [0, maxPrice],
      areaRange: [0, maxArea],
      bedrooms: "any",
      propertyType: "any",
      community: "any",
      status: "any",
      furnishing: "any",
    });
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="flex flex-col">
        <SheetHeader>
          <SheetTitle>Filter Properties</SheetTitle>
          <SheetDescription>
            Refine your search to find the perfect property.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="flex-grow pr-6">
        <div className="space-y-8 py-4">
          {/* Price Range Filter */}
          <div className="space-y-4">
            <Label>Price Range (QAR)</Label>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'QAR', minimumFractionDigits: 0 }).format(filters.priceRange[0])}</span>
              <span>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'QAR', minimumFractionDigits: 0 }).format(filters.priceRange[1])}</span>
            </div>
            <Slider
              value={filters.priceRange}
              onValueChange={(value) => handleFilterChange('priceRange', value)}
              max={maxPrice}
              step={50000}
            />
          </div>
          
           {/* Area Range Filter */}
           <div className="space-y-4">
            <Label>Area (sqm)</Label>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{filters.areaRange[0]} sqm</span>
              <span>{filters.areaRange[1]} sqm</span>
            </div>
            <Slider
              value={filters.areaRange}
              onValueChange={(value) => handleFilterChange('areaRange', value)}
              max={maxArea}
              step={10}
            />
          </div>

          {/* Bedrooms Filter */}
          <div className="space-y-2">
            <Label htmlFor="bedrooms-select">Bedrooms</Label>
            <Select value={filters.bedrooms} onValueChange={(value) => handleFilterChange('bedrooms', value)}>
              <SelectTrigger id="bedrooms-select">
                <SelectValue placeholder="Any" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any</SelectItem>
                {bedroomOptions.map(option => (
                    <SelectItem key={option} value={option}>{option}</SelectItem>
                ))}
                 <SelectItem value="5+">5+ Beds</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Property Type Filter */}
          <div className="space-y-2">
            <Label htmlFor="property-type-select">Property Type</Label>
            <Select
              value={filters.propertyType}
              onValueChange={(value) => handleFilterChange('propertyType', value)}
            >
              <SelectTrigger id="property-type-select">
                <SelectValue placeholder="Any" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any Type</SelectItem>
                {propertyTypes.map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Community Filter */}
          <div className="space-y-2">
            <Label htmlFor="community-select">Community</Label>
            <Select
              value={filters.community}
              onValueChange={(value) => handleFilterChange('community', value)}
            >
              <SelectTrigger id="community-select">
                <SelectValue placeholder="Any" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any Community</SelectItem>
                {communities.map(c => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          {/* Status Filter */}
          <div className="space-y-2">
            <Label htmlFor="status-select">Status</Label>
            <Select
              value={filters.status}
              onValueChange={(value) => handleFilterChange('status', value)}
            >
              <SelectTrigger id="status-select">
                <SelectValue placeholder="Any" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any Status</SelectItem>
                {statuses.map(s => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          {/* Furnishing Filter */}
          <div className="space-y-2">
            <Label htmlFor="furnishing-select">Furnishing</Label>
            <Select
              value={filters.furnishing}
              onValueChange={(value) => handleFilterChange('furnishing', value)}
            >
              <SelectTrigger id="furnishing-select">
                <SelectValue placeholder="Any" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any Furnishing</SelectItem>
                {furnishingOptions.map(f => (
                    <SelectItem key={f} value={f}>{f}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        </ScrollArea>
        <SheetFooter>
          <Button variant="ghost" onClick={handleReset}>Reset</Button>
          <Button onClick={() => onOpenChange(false)} className="w-full">
            Show Results
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
