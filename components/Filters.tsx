import React from 'react';
import { FilterState } from '../types';
import { Card } from './ui/Card';
import { SlidersHorizontal } from 'lucide-react';

interface FiltersProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  minPriceAvailable: number;
  maxPriceAvailable: number;
  availableAirlines: string[]; // Added this prop
}

export const Filters: React.FC<FiltersProps> = ({ 
  filters, 
  onChange,
  minPriceAvailable,
  maxPriceAvailable,
  availableAirlines
}) => {
  
  const handleStopToggle = (stopCount: number) => {
    const currentStops = filters.stops || [];
    const newStops = currentStops.includes(stopCount)
      ? currentStops.filter(s => s !== stopCount)
      : [...currentStops, stopCount];
      
    // If empty, set to null (all), otherwise set array
    onChange({ ...filters, stops: newStops.length === 0 ? null : newStops });
  };

  const handleAirlineToggle = (airline: string) => {
    const current = filters.airlines;
    const newAirlines = current.includes(airline)
      ? current.filter(a => a !== airline)
      : [...current, airline];
    onChange({ ...filters, airlines: newAirlines });
  };

  return (
    <Card className="p-5 h-full space-y-8 sticky top-4">
      <div className="flex items-center gap-2 pb-4 border-b border-gray-100">
        <SlidersHorizontal className="w-5 h-5 text-blue-600" />
        <h3 className="font-bold text-gray-800">Filters</h3>
      </div>

      {/* Stops */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-gray-900">Stops</h4>
        <div className="space-y-2">
          {[0, 1, 2].map((stop) => (
            <label key={stop} className="flex items-center gap-3 cursor-pointer group">
              <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                 (filters.stops === null || filters.stops.includes(stop)) 
                  ? 'bg-blue-600 border-blue-600' 
                  : 'bg-white border-gray-300 group-hover:border-blue-400'
              }`}>
                {(filters.stops === null || filters.stops.includes(stop)) && (
                   <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                   </svg>
                )}
              </div>
              <input 
                type="checkbox" 
                className="hidden"
                checked={filters.stops === null || filters.stops.includes(stop)}
                onChange={() => handleStopToggle(stop)}
              />
              <span className="text-sm text-gray-700">
                {stop === 0 ? 'Direct' : stop === 1 ? '1 Stop' : '2+ Stops'}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Price */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h4 className="text-sm font-semibold text-gray-900">Max Price</h4>
          <span className="text-sm font-bold text-blue-600">${filters.maxPrice}</span>
        </div>
        <input
          type="range"
          min={minPriceAvailable}
          max={maxPriceAvailable}
          step={10}
          value={filters.maxPrice}
          onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
        />
        <div className="flex justify-between text-xs text-gray-400">
          <span>${minPriceAvailable}</span>
          <span>${maxPriceAvailable}</span>
        </div>
      </div>

      {/* Airlines */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-gray-900">Airlines</h4>
        {availableAirlines.length === 0 ? (
          <p className="text-xs text-gray-400 italic">Available after search</p>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
            {availableAirlines.map((airline) => (
              <label key={airline} className="flex items-center gap-3 cursor-pointer group">
                <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                   filters.airlines.length === 0 || filters.airlines.includes(airline)
                    ? 'bg-blue-600 border-blue-600' 
                    : 'bg-white border-gray-300 group-hover:border-blue-400'
                }`}>
                   {(filters.airlines.length === 0 || filters.airlines.includes(airline)) && (
                     <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                     </svg>
                  )}
                </div>
                <input 
                  type="checkbox" 
                  className="hidden"
                  checked={filters.airlines.length === 0 || filters.airlines.includes(airline)}
                  onChange={() => handleAirlineToggle(airline)}
                />
                <span className="text-sm text-gray-700 truncate">{airline}</span>
              </label>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};
