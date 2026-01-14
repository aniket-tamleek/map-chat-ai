"use client";

import { useEffect, useState } from "react";
import type { Property } from "@/lib/types";
import { getProperties } from "@/lib/actions";
import { Header } from "@/components/app/Header";
import { MapProvider } from "@/components/app/MapProvider";
import { MapPanel } from "@/components/app/MapPanel";
import { PropertyListingsPanel } from "@/components/app/PropertyListingsPanel";
import { ChatPanel } from "@/components/app/ChatPanel";
import { PropertyDetailModal } from "@/components/app/PropertyDetailModal";
import { FilterPanel, type FilterState } from "@/components/app/FilterPanel";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Skeleton } from "@/components/ui/skeleton";
import type { ChatWithAssistantOutput } from "@/ai/flows/schemas";

type SortingState = {
  sortBy: 'price' | 'sqft' | 'listingDate';
  sortOrder: 'asc' | 'desc';
}

export default function Home() {
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(
    null
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
  
  const [filters, setFilters] = useState<FilterState>({
    priceRange: [0, 3000000],
    areaRange: [0, 500],
    bedrooms: "any",
    propertyType: "any",
    community: "any",
    status: "any",
    furnishing: "any",
  });

  const [sorting, setSorting] = useState<SortingState>({
    sortBy: 'listingDate',
    sortOrder: 'desc'
  });
  
  const [initialFilters, setInitialFilters] = useState<FilterState>({
    priceRange: [0, 3000000],
    areaRange: [0, 500],
    bedrooms: "any",
    propertyType: "any",
    community: "any",
    status: "any",
    furnishing: "any",
  });

  useEffect(() => {
    const loadProperties = async () => {
      setIsLoading(true);
      try {
        const fetchedProperties = await getProperties();
        setAllProperties(fetchedProperties);
        setFilteredProperties(fetchedProperties);
        if (fetchedProperties.length > 0) {
          setSelectedProperty(fetchedProperties[0]);
          const maxPrice = Math.max(...fetchedProperties.map(p => p.price));
          const maxArea = Math.max(...fetchedProperties.map(p => p.sqft));
          const initialFilterState = {
            priceRange: [0, maxPrice] as [number, number],
            areaRange: [0, maxArea] as [number, number],
            bedrooms: "any",
            propertyType: "any",
            community: "any",
            status: "any",
            furnishing: "any",
          }
          setFilters(initialFilterState);
          setInitialFilters(initialFilterState);
        }
      } catch (error) {
        console.error("Failed to fetch properties:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadProperties();
  }, []);

  useEffect(() => {
    const applyFiltersAndSorting = () => {
      let tempProperties = [...allProperties];

      // Price filter
      if(filters.priceRange) {
        tempProperties = tempProperties.filter(
          (p) => p.price >= filters.priceRange[0] && p.price <= filters.priceRange[1]
        );
      }
      
      // Area filter
       if(filters.areaRange) {
        tempProperties = tempProperties.filter(
          (p) => p.sqft >= filters.areaRange[0] && p.sqft <= filters.areaRange[1]
        );
       }

      // Bedrooms filter
      if (filters.bedrooms && filters.bedrooms !== "any") {
        if (filters.bedrooms === "5+") {
            const bedNum = 5;
            tempProperties = tempProperties.filter((p) => typeof p.bedrooms === 'number' && p.bedrooms >= bedNum);
        } else if (filters.bedrooms === 'Studio') {
            tempProperties = tempProperties.filter((p) => p.bedrooms === 'Studio');
        }
        else {
            const bedNum = parseInt(filters.bedrooms);
            tempProperties = tempProperties.filter((p) => p.bedrooms === bedNum);
        }
      }

      // Property type filter
      if (filters.propertyType && filters.propertyType !== "any") {
        tempProperties = tempProperties.filter(
          (p) => p.type === filters.propertyType
        );
      }
      
      // Community filter
      if (filters.community && filters.community !== "any") {
        tempProperties = tempProperties.filter(
          (p) => p.community === filters.community
        );
      }
      
      // Status filter
      if (filters.status && filters.status !== "any") {
        tempProperties = tempProperties.filter(
          (p) => p.status.toLowerCase().includes(filters.status.toLowerCase())
        );
      }

      // Furnishing filter
      if (filters.furnishing && filters.furnishing !== "any") {
        tempProperties = tempProperties.filter(
          (p) => p.furnishing === filters.furnishing
        );
      }

      // Sorting logic
      tempProperties.sort((a, b) => {
        let valA = a[sorting.sortBy];
        let valB = b[sorting.sortBy];

        if (sorting.sortBy === 'listingDate') {
          valA = new Date(a.listingDate).getTime();
          valB = new Date(b.listingDate).getTime();
        }

        if (typeof valA === 'number' && typeof valB === 'number') {
            return sorting.sortOrder === 'asc' ? valA - valB : valB - valA;
        }
        if(typeof valA === 'string' && typeof valB === 'string') {
            return sorting.sortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
        }
        return 0;
      });

      setFilteredProperties(tempProperties);

      // If a selected property is filtered out, deselect it
      if (selectedProperty && !tempProperties.find(p => p.id === selectedProperty.id)) {
        setSelectedProperty(tempProperties.length > 0 ? tempProperties[0] : null);
      } else if (!selectedProperty && tempProperties.length > 0) {
        setSelectedProperty(tempProperties[0]);
      }

    };

    applyFiltersAndSorting();
  }, [filters, sorting, allProperties]);


  const handleSelectProperty = (property: Property | null) => {
    setSelectedProperty(property);
  };

  const handleOpenModal = (property: Property) => {
    setSelectedProperty(property);
    setIsModalOpen(true);
  };
  
  const handleAssistantResponse = (response: Partial<ChatWithAssistantOutput>) => {
    if (response.filters) {
      let updatedFilters = { ...filters, ...response.filters };
      
      const newFilters = response.filters;
      // If a text-based filter is set to 'any', reset it to the initial state value
      (Object.keys(newFilters) as Array<keyof FilterState>).forEach(key => {
          if (newFilters[key] === 'any') {
              updatedFilters[key] = initialFilters[key];
          }
      });
  
      // If all text-based filters are reset, reset the range sliders as well
      const allReset = !Object.values(updatedFilters).some(v => v !== 'any' && typeof v === 'string');
      if (
        newFilters.bedrooms === 'any' && 
        newFilters.propertyType === 'any' &&
        newFilters.community === 'any' &&
        newFilters.status === 'any' &&
        newFilters.furnishing === 'any'
      ) {
        updatedFilters.priceRange = initialFilters.priceRange;
        updatedFilters.areaRange = initialFilters.areaRange;
      }
  
      setFilters(updatedFilters);
    }
    if (response.sorting) {
      setSorting(response.sorting);
    }
  }
  
  const LoadingSkeleton = () => (
    <div className="p-4 space-y-4">
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-28 w-full" />
    </div>
  );


  return (
    <div className="flex flex-col h-screen bg-background text-foreground font-body overflow-hidden">
      <Header onFilterClick={() => setIsFilterPanelOpen(true)} />
      <main className="flex-grow overflow-hidden">
        <ResizablePanelGroup
          direction="horizontal"
          className="h-full max-h-full"
          autoSaveId="tamleek-plus-layout"
        >
          <ResizablePanel defaultSize={25} minSize={20} collapsible={true}>
            <div className="h-full rounded-xl bg-card shadow-lg overflow-hidden flex flex-col m-1">
              <ChatPanel 
                selectedProperty={selectedProperty} 
                onAssistantResponse={handleAssistantResponse}
                properties={allProperties}
                currentFilters={filters}
                currentSorting={sorting}
              />
            </div>
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={40} minSize={30}>
            <div className="h-full rounded-xl bg-card shadow-lg overflow-hidden flex flex-col m-1">
              {isLoading ? (
                <LoadingSkeleton />
              ) : (
                <PropertyListingsPanel
                  properties={filteredProperties}
                  onSelectProperty={handleSelectProperty}
                  selectedProperty={selectedProperty}
                  onCardClick={handleOpenModal}
                />
              )}
            </div>
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={35} minSize={20} collapsible={true}>
            <div className="h-full rounded-xl bg-card shadow-lg overflow-hidden flex flex-col m-1">
              <MapProvider>
                <MapPanel
                  properties={filteredProperties}
                  selectedProperty={selectedProperty}
                  onSelectProperty={handleSelectProperty}
                  onMarkerClick={handleOpenModal}
                />
              </MapProvider>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </main>

      {selectedProperty && (
        <PropertyDetailModal
          property={selectedProperty}
          isOpen={isModalOpen}
          onOpenChange={setIsModalOpen}
        />
      )}
      <FilterPanel 
        isOpen={isFilterPanelOpen}
        onOpenChange={setIsFilterPanelOpen}
        filters={filters}
        onFiltersChange={setFilters}
        properties={allProperties}
      />
    </div>
  );
}
