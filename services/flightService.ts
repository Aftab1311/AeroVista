import { Flight, SearchParams } from '../types';

const CLIENT_ID = import.meta.env.VITE_API_KEY;
const CLIENT_SECRET = import.meta.env.VITE_API_SECRET;

// In-memory token cache
let accessToken: string | null = null;
let tokenExpirationTime = 0;

const getAmadeusToken = async (): Promise<string> => {
  // Return cached token if still valid (minus 60s buffer)
  if (accessToken && Date.now() < tokenExpirationTime - 60000) {
    return accessToken;
  }

  const url = "https://test.api.amadeus.com/v1/security/oauth2/token";
  const body = new URLSearchParams();
  body.append("grant_type", "client_credentials");
  body.append("client_id", CLIENT_ID);
  body.append("client_secret", CLIENT_SECRET);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });

    if (!response.ok) {
      throw new Error(`Auth failed: ${response.statusText}`);
    }

    const data = await response.json();
    accessToken = data.access_token;
    // expires_in is in seconds
    tokenExpirationTime = Date.now() + (data.expires_in * 1000);
    return accessToken as string;
  } catch (error) {
    console.error("Error fetching Amadeus token:", error);
    throw error;
  }
};

const parseDuration = (ptDuration: string): number => {
  // Format is usually PT#H#M or PT#H or PT#M
  // e.g. PT2H30M
  const match = ptDuration.match(/PT(\d+H)?(\d+M)?/);
  if (!match) return 0;
  
  const hours = match[1] ? parseInt(match[1].replace('H', '')) : 0;
  const minutes = match[2] ? parseInt(match[2].replace('M', '')) : 0;
  
  return (hours * 60) + minutes;
};

export const searchFlights = async (params: SearchParams): Promise<Flight[]> => {
  const { origin, destination, date, passengers } = params;
  if (!origin || !destination || !date) return [];

  try {
    const token = await getAmadeusToken();
    
    // Amadeus Flight Offers Search API
    // nonStop=false to get diverse results, max=50 for the assignment
    const url = new URL("https://test.api.amadeus.com/v2/shopping/flight-offers");
    url.searchParams.append("originLocationCode", origin);
    url.searchParams.append("destinationLocationCode", destination);
    url.searchParams.append("departureDate", date);
    url.searchParams.append("adults", passengers.toString());
    url.searchParams.append("max", "50");

    const response = await fetch(url.toString(), {
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    if (!response.ok) {
        const err = await response.text();
        console.error("Amadeus API Error:", err);
        throw new Error(`Flight search failed: ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.data || !Array.isArray(data.data)) {
        return [];
    }

    // Mapping Amadeus response to our Flight interface
    const carriers = data.dictionaries?.carriers || {};
    const aircrafts = data.dictionaries?.aircraft || {};

    return data.data.map((offer: any) => {
        const itinerary = offer.itineraries[0];
        const segments = itinerary.segments;
        const firstSegment = segments[0];
        const lastSegment = segments[segments.length - 1];

        // Carrier
        const carrierCode = firstSegment.carrierCode;
        const carrierName = carriers[carrierCode] || carrierCode;

        // Stops
        const stops = segments.length - 1;

        // Aircraft
        const aircraftCode = firstSegment.aircraft?.code;
        const aircraftName = aircrafts[aircraftCode] || aircraftCode || "Boeing/Airbus";

        return {
            id: offer.id,
            airline: carrierName,
            airlineCode: carrierCode,
            flightNumber: `${carrierCode}${firstSegment.number}`,
            origin: firstSegment.departure.iataCode,
            destination: lastSegment.arrival.iataCode,
            departureTime: firstSegment.departure.at,
            arrivalTime: lastSegment.arrival.at,
            durationMinutes: parseDuration(itinerary.duration),
            price: parseFloat(offer.price.grandTotal),
            stops: stops,
            aircraft: aircraftName
        };
    }).sort((a: Flight, b: Flight) => a.price - b.price);

  } catch (error) {
    console.error("Failed to fetch flights", error);
    return [];
  }
};
