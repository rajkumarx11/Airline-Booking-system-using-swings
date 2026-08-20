import React from 'react';
import { Flight } from '../types';
import {
  BarChart2,
  TrendingUp,
  DollarSign,
  Plane,
  AlertCircle,
  CheckCircle,
  HelpCircle,
  Award,
  Layers,
  MapPin,
  Clock
} from 'lucide-react';

interface DatasetInsightsProps {
  flights: Flight[];
}

export const DatasetInsights: React.FC<DatasetInsightsProps> = ({ flights }) => {
  const avgPrice = Math.round(flights.reduce((acc, f) => acc + f.price, 0) / (flights.length || 1));
  const minPrice = Math.min(...flights.map((f) => f.price));
  const maxPrice = Math.max(...flights.map((f) => f.price));

  // Airline price averages
  const airlineMap: { [key: string]: { total: number; count: number } } = {};
  flights.forEach((f) => {
    if (!airlineMap[f.airline]) {
      airlineMap[f.airline] = { total: 0, count: 0 };
    }
    airlineMap[f.airline].total += f.price;
    airlineMap[f.airline].count += 1;
  });

  const airlineStats = Object.keys(airlineMap).map((airline) => ({
    airline,
    avg: Math.round(airlineMap[airline].total / airlineMap[airline].count),
    count: airlineMap[airline].count,
  })).sort((a, b) => b.avg - a.avg);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 p-6 rounded-2xl border border-blue-800/40 shadow-xl space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-blue-500/20 rounded-full border border-blue-400/30 text-blue-300 text-xs font-semibold">
          <BarChart2 className="w-3.5 h-3.5 text-blue-400" />
          <span>Indian Flight Dataset Pricing Analytics</span>
        </div>

        <h2 className="text-2xl font-extrabold text-white">
          Domestic Indian Airlines Price & Route Analytics
        </h2>

        <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
          Comprehensive market overview analyzing domestic itineraries across 12 major Indian airlines including IndiGo, Air India, SpiceJet, Vistara, Jet Airways, AirAsia, and GoAir.
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-lg space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Average Ticket Price</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">₹9,048</div>
          <p className="text-[11px] text-slate-400">Baseline across all 12 domestic airlines</p>
        </div>

        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-lg space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Lowest Non-Stop Price</span>
            <CheckCircle className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-extrabold text-blue-400 font-mono">₹2,990</div>
          <p className="text-[11px] text-slate-400">Trujet & SpiceJet budget routes</p>
        </div>

        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-lg space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Highest Business Ticket</span>
            <AlertCircle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold text-amber-400 font-mono">₹28,500</div>
          <p className="text-[11px] text-slate-400">Jet Airways Business & Premium multi-stop</p>
        </div>

        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-lg space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Airlines Analyzed</span>
            <Plane className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">12 Airlines</div>
          <p className="text-[11px] text-slate-400">Full Indian domestic network</p>
        </div>
      </div>

      {/* Main Insights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Key Business Insights */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-xl space-y-5">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-3">
              <Award className="w-4 h-4 text-blue-400" />
              <span>Key Dataset Discoveries & Business Questions</span>
            </h3>

            <div className="space-y-4">
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800/80 space-y-1.5">
                <h4 className="text-xs font-bold text-emerald-400 flex items-center space-x-2">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>Non-Stop Flights are the Most Economical</span>
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  All non-stop flights in the dataset cost below ₹10,000. For budget-conscious travelers in India, direct routes offer both minimum travel time and lowest fare outlay.
                </p>
              </div>

              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800/80 space-y-1.5">
                <h4 className="text-xs font-bold text-amber-400 flex items-center space-x-2">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Impact of Flight Stops on Pricing</span>
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Flight prices increase significantly with the number of layover stops. Multi-stop flights (3-stop and 4-stop) consistently cost above ₹10,000. 1-stop flights show 50% priced under ₹10,000, with top 25% ranging from ₹10,000 to ₹15,000.
                </p>
              </div>

              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800/80 space-y-1.5">
                <h4 className="text-xs font-bold text-indigo-400 flex items-center space-x-2">
                  <Plane className="w-3.5 h-3.5" />
                  <span>Airline Ranking & Price Premium</span>
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Jet Airways and Vistara Premium Economy represent the highest ticket prices, whereas Trujet, SpiceJet, and IndiGo offer the most competitive low-cost fares across domestic routes like Delhi-Mumbai and Bangalore-Kolkata.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Airline Price Ranking Bar chart / list */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-3">
            <BarChart2 className="w-4 h-4 text-emerald-400" />
            <span>Average Fare by Airline</span>
          </h3>

          <div className="space-y-3">
            {airlineStats.map((item) => {
              const pct = Math.min(100, Math.round((item.avg / 30000) * 100));
              return (
                <div key={item.airline} className="space-y-1 text-xs">
                  <div className="flex justify-between items-center text-slate-200">
                    <span className="font-medium text-slate-300 truncate max-w-[180px]">{item.airline}</span>
                    <span className="font-mono font-bold text-emerald-400">₹{item.avg.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-emerald-400 h-full rounded-full transition-all"
                      style={{ width: `${Math.max(10, pct)}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};
