import React from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ZAxis,
  Cell
} from 'recharts';
import { Flight } from '../types';
import { Card } from './ui/Card';

interface PriceGraphProps {
  flights: Flight[];
}

export const PriceGraph: React.FC<PriceGraphProps> = ({ flights }) => {
  // Transform data for the chart: X = Departure Hour (decimal), Y = Price
  const data = flights.map(f => {
    const date = new Date(f.departureTime);
    const hour = date.getHours() + date.getMinutes() / 60;
    return {
      ...f,
      hour, // For X Axis
      tooltipTime: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  });

  // Generate color based on airline string hash
  const getAirlineColor = (airline: string) => {
    let hash = 0;
    for (let i = 0; i < airline.length; i++) {
      hash = airline.charCodeAt(i) + ((hash << 5) - hash);
    }
    const c = (hash & 0x00FFFFFF).toString(16).toUpperCase();
    return '#' + '00000'.substring(0, 6 - c.length) + c;
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 shadow-lg rounded-lg text-xs">
          <p className="font-bold text-gray-900">{data.airline}</p>
          <p className="text-gray-600">{data.tooltipTime}</p>
          <p className="text-blue-600 font-bold text-sm">${data.price.toFixed(2)}</p>
          <p className="text-gray-500">{data.stops === 0 ? 'Direct' : `${data.stops} Stop(s)`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="p-4 h-64 md:h-80 bg-white">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-gray-800 text-sm md:text-base">Price Analysis</h3>
        <span className="text-xs text-gray-400">Price vs. Departure Time</span>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
          <XAxis 
            type="number" 
            dataKey="hour" 
            name="Time" 
            unit="h" 
            domain={[0, 24]} 
            tickFormatter={(tick) => `${tick}:00`}
            tick={{ fontSize: 12, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis 
            type="number" 
            dataKey="price" 
            name="Price" 
            unit="$" 
            tick={{ fontSize: 12, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
            width={40}
          />
          <ZAxis type="number" range={[50, 400]} /> {/* Bubble size */}
          <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
          <Scatter name="Flights" data={data} fill="#8884d8">
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getAirlineColor(entry.airline)} />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </Card>
  );
};
