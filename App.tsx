import React, { useState, useEffect, useMemo } from 'react';
import { SearchForm } from './components/SearchForm';
import { Filters } from './components/Filters';
import { FlightList } from './components/FlightList';
import { PriceGraph } from './components/PriceGraph';
import { Flight, SearchParams, FilterState } from './types';
import { searchFlights } from './services/flightService';
import { INITIAL_FILTERS } from './constants';
import { Plane, Menu, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './components/ui/Button';

const ITEMS_PER_PAGE = 5;

export default function App() {
  const [loading, setLoading] = useState(false);
  const [allFlights, setAllFlights] = useState<Flight[]>([]);
  const [searchInitiated, setSearchInitiated] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // Filter State
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);

  // Fetch flights when search params change
  const handleSearch = async (params: SearchParams) => {
    setLoading(true);
    setSearchInitiated(true);
    // Reset filters on new search
    setFilters(INITIAL_FILTERS); 
    setAllFlights([]); // Clear previous results while loading
    
    try {
      const results = await searchFlights(params);
      setAllFlights(results);
      
      // Auto-adjust max price filter to max of results
      if (results.length > 0) {
        const maxPriceInResults = Math.max(...results.map(f => f.price));
        setFilters(prev => ({ ...prev, maxPrice: Math.ceil(maxPriceInResults + 100) }));
      }
    } catch (error) {
      console.error("Search failed", error);
    } finally {
      setLoading(false);
    }
  };

  // Derive unique airlines from the results
  const availableAirlines = useMemo(() => {
    const airlines = new Set(allFlights.map(f => f.airline));
    return Array.from(airlines).sort();
  }, [allFlights]);

  // Derived state: Filtered Flights
  const filteredFlights = useMemo(() => {
    return allFlights.filter(flight => {
      // Price Filter
      if (flight.price > filters.maxPrice) return false;
      
      // Stops Filter (if null, allow all. If array, must include)
      if (filters.stops !== null && !filters.stops.includes(flight.stops)) return false;
      
      // Airline Filter (if empty, allow all. If array, must include)
      if (filters.airlines.length > 0 && !filters.airlines.includes(flight.airline)) return false;

      return true;
    });
  }, [allFlights, filters]);

  // Derived bounds for UI
  const minPriceAvailable = useMemo(() => 
    allFlights.length ? Math.min(...allFlights.map(f => f.price)) : 0
  , [allFlights]);

  const maxPriceAvailable = useMemo(() => 
    allFlights.length ? Math.max(...allFlights.map(f => f.price)) : 2000
  , [allFlights]);

  // Pagination Logic
  useEffect(() => {
    setCurrentPage(1);
  }, [filters, allFlights]);

  const totalPages = Math.ceil(filteredFlights.length / ITEMS_PER_PAGE);
  const paginatedFlights = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredFlights.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredFlights, currentPage]);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    document.getElementById('flight-list-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <Plane className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-600">
              AeroVista
            </span>
          </div>
          <div className="flex items-center gap-4">
             {/* Mobile Filter Toggle */}
             {searchInitiated && (
               <Button 
                 variant="ghost" 
                 size="sm" 
                 className="md:hidden"
                 onClick={() => setShowMobileFilters(true)}
               >
                 Filters
               </Button>
             )}
            <div className="h-8 w-8 bg-gray-200 rounded-full flex items-center justify-center text-sm font-bold text-gray-500">
              JD
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 bg-slate-50 relative">
        {/* Hero / Search Section */}
        <div className={`bg-white transition-all duration-500 ease-in-out ${searchInitiated ? 'py-6 border-b border-gray-200 shadow-sm' : 'py-20 md:py-32'}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {!searchInitiated && (
              <h1 className="text-4xl md:text-5xl font-extrabold text-center text-gray-900 mb-8 tracking-tight">
                Discover your next <span className="text-blue-600">adventure</span>.
              </h1>
            )}
            <SearchForm onSearch={handleSearch} isSearching={loading} />
          </div>
        </div>

        {/* Results Section */}
        {searchInitiated && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col md:flex-row gap-6">
              
              {/* Sidebar Filters (Desktop) */}
              <aside className="hidden md:block w-64 flex-shrink-0">
                <Filters 
                  filters={filters} 
                  onChange={setFilters}
                  minPriceAvailable={minPriceAvailable}
                  maxPriceAvailable={maxPriceAvailable}
                  availableAirlines={availableAirlines}
                />
              </aside>

              {/* Mobile Filter Drawer */}
              {showMobileFilters && (
                <div className="fixed inset-0 z-50 flex md:hidden">
                  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowMobileFilters(false)}></div>
                  <div className="relative bg-white w-4/5 max-w-sm h-full shadow-2xl p-4 overflow-y-auto animate-in slide-in-from-right">
                    <div className="flex justify-between items-center mb-4">
                      <h2 className="text-lg font-bold">Filters</h2>
                      <button onClick={() => setShowMobileFilters(false)}>
                        <X className="w-6 h-6 text-gray-500" />
                      </button>
                    </div>
                    <Filters 
                      filters={filters} 
                      onChange={setFilters}
                      minPriceAvailable={minPriceAvailable}
                      maxPriceAvailable={maxPriceAvailable}
                      availableAirlines={availableAirlines}
                    />
                  </div>
                </div>
              )}

              {/* Main Feed */}
              <div className="flex-1 space-y-6 min-w-0">
                {/* Visualizations */}
                {!loading && filteredFlights.length > 0 && (
                   <PriceGraph flights={filteredFlights} />
                )}

                {/* List Header */}
                <div id="flight-list-top" className="flex justify-between items-center scroll-mt-24">
                   <h2 className="text-lg font-bold text-gray-800">
                     {loading ? 'Searching...' : `${filteredFlights.length} flights found`}
                   </h2>
                </div>

                {/* Flight Cards */}
                <FlightList flights={paginatedFlights} loading={loading} />

                {/* Pagination Controls */}
                {!loading && filteredFlights.length > ITEMS_PER_PAGE && (
                  <div className="flex justify-center items-center gap-4 pt-4 pb-8">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                    </Button>
                    <span className="text-sm font-medium text-gray-600">
                      Page {currentPage} of {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                    >
                      Next <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
