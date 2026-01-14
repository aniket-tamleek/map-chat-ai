"use client";

import { useEffect, useState } from "react";
import { Map, AdvancedMarker } from "@vis.gl/react-google-maps";
import type { Property } from "@/lib/types";
import { MapPin } from "lucide-react";

interface MapPanelProps {
  properties: Property[];
  selectedProperty: Property | null;
  onSelectProperty: (property: Property) => void;
  onMarkerClick: (property: Property) => void;
}

export function MapPanel({
  properties,
  selectedProperty,
  onMarkerClick,
}: MapPanelProps) {
  const [center, setCenter] = useState({ lat: 34.0522, lng: -118.2437 });

  useEffect(() => {
    if (selectedProperty) {
      setCenter({ lat: selectedProperty.lat, lng: selectedProperty.lng });
    }
  }, [selectedProperty]);

  return (
    <div className="h-full w-full" style={{ touchAction: 'none' }}>
      <Map
        mapId="tamleek-plus-map"
        style={{ width: "100%", height: "100%" }}
        defaultCenter={center}
        center={center}
        defaultZoom={11}
        gestureHandling={"greedy"}
        disableDefaultUI={true}
        zoomControl={true}
      >
        {properties.map((property) => (
          <AdvancedMarker
            key={property.id}
            position={{ lat: property.lat, lng: property.lng }}
            onClick={() => onMarkerClick(property)}
          >
            <button
              type="button"
              className="focus:outline-none"
              aria-label={`View property: ${property.address}`}
            >
              <MapPin
                className={`h-8 w-8 transition-colors drop-shadow-lg ${
                  selectedProperty?.id === property.id
                    ? "text-primary fill-primary/50"
                    : "text-accent fill-accent/30 hover:text-primary hover:fill-primary/50"
                }`}
              />
            </button>
          </AdvancedMarker>
        ))}
      </Map>
    </div>
  );
}
