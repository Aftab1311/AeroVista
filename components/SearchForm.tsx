import React, { useState } from 'react';
import { Search, Sparkles, MapPin, Calendar, Users } from 'lucide-react';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { AIRPORTS } from '../constants';
import { SearchParams, AirportCode } from '../types';

interface SearchFormProps {
  onSearch: (params: SearchParams) => void;
  isSearching: boolean;
}

export const SearchForm: React.FC<SearchFormProps> = ({ onSearch, isSearching }) => {
  const [params, setParams] = useState<SearchParams>({
    origin: AirportCode.JFK,
    destination: AirportCode.LHR,
    date: new Date().toISOString().split('T')[0],
    passengers: 1,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(params);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-4">
      {/* Main Form */}
      <Card className="p-4 md:p-6 bg-white/90 backdrop-blur-sm shadow-xl border-t-4 border-t-blue-600">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1">
              <MapPin className="w-3 h-3" /> From
            </label>
            <div className="relative">
              <select
                className="w-full p-3 cursor-pointer bg-gray-50 border border-gray-200 rounded-lg appearance-none font-medium focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
                value={params.origin}
                onChange={(e) => setParams({ ...params, origin: e.target.value as AirportCode })}
              >
                <option value="" disabled>Select Origin</option>
                {AIRPORTS.map((airport) => (
                  <option key={airport.code} value={airport.code}>
                    {airport.city} ({airport.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1">
              <MapPin className="w-3 h-3" /> To
            </label>
            <div className="relative">
              <select
                className="w-full cursor-pointer p-3 bg-gray-50 border border-gray-200 rounded-lg appearance-none font-medium focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
                value={params.destination}
                onChange={(e) => setParams({ ...params, destination: e.target.value as AirportCode })}
              >
                <option value="" disabled>Select Dest.</option>
                {AIRPORTS.map((airport) => (
                  <option key={airport.code} value={airport.code} disabled={airport.code === params.origin}>
                    {airport.city} ({airport.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1">
              <Calendar className="w-3 h-3 " /> Date
            </label>
            <input
              type="date"
              className="w-full cursor-pointer p-3 bg-gray-50 border border-gray-200 rounded-lg font-medium focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
              value={params.date}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setParams({ ...params, date: e.target.value })}
            />
          </div>

          <div className="flex items-end">
            <Button 
              type="submit" 
              className="w-full h-[46px] shadow-lg shadow-blue-500/30"
              disabled={isSearching}
            >
              {isSearching ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                  Searching...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Search className="w-4 h-4" />
                  Search Flights
                </span>
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};