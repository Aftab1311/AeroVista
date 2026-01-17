import React from 'react';
import { Flight } from '../types';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { ArrowRight, Plane } from 'lucide-react';
import { getAirlineLogoUrl } from '../constants';

interface FlightListProps {
  flights: Flight[];
  loading: boolean;
}

export const FlightList: React.FC<FlightListProps> = ({ flights, loading }) => {
  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="p-4 md:p-6 animate-pulse">
            <div className="flex flex-col md:flex-row gap-4 justify-between">
              <div className="w-full md:w-1/4 h-8 bg-gray-200 rounded"></div>
              <div className="w-full md:w-1/2 h-8 bg-gray-200 rounded"></div>
              <div className="w-full md:w-1/4 h-8 bg-gray-200 rounded"></div>
            </div>
            <div className="mt-4 w-full h-12 bg-gray-100 rounded"></div>
          </Card>
        ))}
      </div>
    );
  }

  if (flights.length === 0) {
    return (
      <Card className="p-8 md:p-12 text-center text-gray-500">
        <Plane className="w-10 h-10 md:w-12 md:h-12 mx-auto text-gray-300 mb-4" />
        <p className="text-base md:text-lg font-medium">No flights found matching your criteria.</p>
        <p className="text-xs md:text-sm">Try adjusting your filters.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-3 md:space-y-4">
      {flights.map((flight) => {
        const dep = new Date(flight.departureTime);
        const arr = new Date(flight.arrivalTime);
        
        return (
          <Card key={flight.id} className="p-4 md:p-5 hover:shadow-md transition-shadow duration-200 border-l-4 border-l-transparent hover:border-l-blue-500 group">
            <div className="flex flex-col md:flex-row gap-4 md:gap-6 items-center">
              
              {/* Airline Info */}
              <div className="flex items-center gap-3 w-full md:w-1/4">
                <img 
                  src={getAirlineLogoUrl(flight.airlineCode)} 
                  alt={flight.airline}
                  className="w-8 h-8 md:w-10 md:h-10 object-contain rounded-full bg-white p-0.5 shadow-sm border border-gray-100 flex-shrink-0"
                  onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/40?text=Air' }}
                />
                <div className="min-w-0 flex-1">
                  <h4 className="font-semibold text-gray-900 truncate text-sm md:text-base" title={flight.airline}>{flight.airline}</h4>
                  <p className="text-xs text-gray-500 truncate">{flight.aircraft}</p>
                </div>
              </div>

              {/* Route Info */}
              <div className="flex-1 w-full flex items-center justify-between gap-2 md:px-6">
                <div className="text-center min-w-[60px]">
                  <div className="text-lg md:text-2xl font-bold text-gray-800 leading-tight">
                    {dep.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <div className="text-xs md:text-sm font-medium text-gray-500">{flight.origin}</div>
                </div>

                <div className="flex flex-col items-center flex-1 px-2">
                  <div className="text-xs mb-6 text-gray-400 mb-1 whitespace-nowrap">
                    {Math.floor(flight.durationMinutes / 60)}h {flight.durationMinutes % 60}m
                  </div>
                  <div className="w-full h-px bg-gray-300 relative max-w-[140px]">
                     <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-1.5">
                       {flight.stops === 0 ? (
                         <span className="text-green-600 text-[10px] md:text-xs font-bold whitespace-nowrap">Direct</span>
                       ) : (
                         <span className="text-orange-500 text-[10px] md:text-xs font-bold whitespace-nowrap">{flight.stops} Stop{flight.stops > 1 ? 's' : ''}</span>
                       )}
                     </div>
                  </div>
                </div>

                <div className="text-center min-w-[60px]">
                  <div className="text-lg md:text-2xl font-bold text-gray-800 leading-tight">
                    {arr.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <div className="text-xs md:text-sm font-medium text-gray-500">{flight.destination}</div>
                </div>
              </div>

              {/* Price & Action */}
              <div className="w-full md:w-auto flex flex-row md:flex-col items-center justify-between gap-4 border-t md:border-t-0 md:border-l border-gray-100 pt-3 md:pt-0 md:pl-6 mt-1 md:mt-0">
                <div className="flex flex-col items-start md:items-end">
                  <span className="text-xl md:text-2xl font-bold text-blue-600 leading-none">${flight.price.toFixed(0)}</span>
                  <p className="text-xs text-gray-400">per person</p>
                </div>
                <Button size="sm" className="w-auto px-6 md:w-full whitespace-nowrap">
                  Select <ArrowRight className="w-4 h-4 ml-1 hidden md:inline" />
                </Button>
              </div>

            </div>
          </Card>
        );
      })}
    </div>
  );
};