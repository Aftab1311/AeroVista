import { AirportCode } from './types';

export const AIRPORTS = [
  { code: AirportCode.JFK, city: "New York", name: "John F. Kennedy International" },
  { code: AirportCode.LHR, city: "London", name: "Heathrow Airport" },
  { code: AirportCode.CDG, city: "Paris", name: "Charles de Gaulle Airport" },
  { code: AirportCode.DXB, city: "Dubai", name: "Dubai International" },
  { code: AirportCode.SIN, city: "Singapore", name: "Changi Airport" },
  { code: AirportCode.HND, city: "Tokyo", name: "Haneda Airport" },
  { code: AirportCode.LAX, city: "Los Angeles", name: "Los Angeles International" },
  { code: AirportCode.SFO, city: "San Francisco", name: "San Francisco International" },
  { code: AirportCode.MIA, city: "Miami", name: "Miami International" },
  { code: AirportCode.ORD, city: "Chicago", name: "O'Hare International" },
];

export const INITIAL_FILTERS = {
  maxPrice: 10000,
  stops: null,
  airlines: [],
  timeRange: [0, 24] as [number, number],
};

export const getAirlineLogoUrl = (iataCode: string): string => {
  return `https://pics.avs.io/200/200/${iataCode}.png`; 
};
