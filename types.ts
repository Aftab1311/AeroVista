export type Airline = string;

export enum AirportCode {
  JFK = "JFK",
  LHR = "LHR",
  CDG = "CDG",
  DXB = "DXB",
  SIN = "SIN",
  HND = "HND",
  LAX = "LAX",
  SFO = "SFO",
  MIA = "MIA",
  ORD = "ORD",
}

export interface Flight {
  id: string;
  airline: string; // Airline Name or Code
  airlineCode: string; // IATA Code (e.g., AA, BA)
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string; // ISO String
  arrivalTime: string; // ISO String
  durationMinutes: number;
  price: number;
  stops: number;
  aircraft: string;
}

export interface SearchParams {
  origin: AirportCode | "";
  destination: AirportCode | "";
  date: string;
  passengers: number;
}

export interface FilterState {
  maxPrice: number;
  stops: number[] | null; // null means all
  airlines: string[];
  timeRange: [number, number]; // Hours 0-24
}
