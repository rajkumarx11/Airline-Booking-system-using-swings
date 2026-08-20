import React, { useState, useMemo } from 'react';
import {
  Check,
  Lock,
  Sparkles,
  Wand2,
  Info,
  Compass,
  ShieldAlert,
  Tag,
  LogIn,
  UserCheck,
  ShieldCheck,
} from 'lucide-react';
import { Ticket, UserAccount } from '../types';

export interface SeatSelectorProps {
  classType?: string;
  seatCount: number;
  selectedSeats: string[];
  onSelectSeats: (seats: string[]) => void;
  flightId?: string;
  tickets?: Ticket[];
  occupiedSeats?: string[] | Set<string>;
  currentUser?: UserAccount | null;
  onRequireAuth?: (actionDescription?: string) => void;
}

export const SeatSelector: React.FC<SeatSelectorProps> = ({
  classType = 'Economy',
  seatCount,
  selectedSeats,
  onSelectSeats,
  flightId,
  tickets = [],
  occupiedSeats: customOccupiedSeats,
  currentUser,
  onRequireAuth,
}) => {
  const rows = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const [hoveredSeat, setHoveredSeat] = useState<string | null>(null);

  // Compute live occupied seats for this specific flight from confirmed tickets + custom/default lists
  const occupiedSet = useMemo(() => {
    const set = new Set<string>();

    // Default base pre-booked seats for demo realism
    const baseOccupied = ['01B', '02E', '06D', '09E', '11A'];
    baseOccupied.forEach((s) => set.add(s));

    // Custom passed occupied seats
    if (customOccupiedSeats) {
      if (Array.isArray(customOccupiedSeats)) {
        customOccupiedSeats.forEach((s) => set.add(s));
      } else if (customOccupiedSeats instanceof Set) {
        customOccupiedSeats.forEach((s) => set.add(s));
      }
    }

    // Extract all seats from confirmed tickets for this flight
    if (tickets && flightId) {
      tickets.forEach((t) => {
        if (
          t.status === 'Confirmed' &&
          (t.flightId === flightId || t.flightId?.toLowerCase() === flightId.toLowerCase())
        ) {
          if (t.seatNumber) {
            const bookedSeats = t.seatNumber.split(',').map((s) => s.trim()).filter(Boolean);
            bookedSeats.forEach((code) => set.add(code));
          }
        }
      });
    }

    return set;
  }, [flightId, tickets, customOccupiedSeats]);

  // Helper for seat position type
  const getSeatPositionType = (col: string): 'Window' | 'Middle' | 'Aisle' => {
    if (col === 'A' || col === 'F') return 'Window';
    if (col === 'C' || col === 'D') return 'Aisle';
    return 'Middle';
  };

  // Helper for seat tier pricing
  const getSeatPriceDetails = (seatCode: string) => {
    const rowNum = parseInt(seatCode.substring(0, 2), 10);
    const col = seatCode.substring(2);

    if (rowNum <= 3) {
      return {
        tier: 'Business Class',
        surcharge: 2500,
        priceLabel: '+₹2,500',
        badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
        description: 'Reclining Flat Bed & Gourmet Dining',
      };
    }
    if (rowNum === 6) {
      return {
        tier: 'Extra Legroom (Exit)',
        surcharge: 800,
        priceLabel: '+₹800',
        badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
        description: '+3 Inches Extra Legroom & Priority Exit',
      };
    }
    if (col === 'A' || col === 'F') {
      return {
        tier: 'Preferred Window',
        surcharge: 200,
        priceLabel: '+₹200',
        badgeClass: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
        description: 'Scenic Window View',
      };
    }
    if (col === 'C' || col === 'D') {
      return {
        tier: 'Preferred Aisle',
        surcharge: 150,
        priceLabel: '+₹150',
        badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
        description: 'Quick Corridor Access',
      };
    }
    return {
      tier: 'Standard Economy',
      surcharge: 0,
      priceLabel: 'Included (₹0)',
      badgeClass: 'bg-slate-800 text-slate-300 border-slate-700',
      description: 'Standard Comfort Seat',
    };
  };

  // Total seat surcharge calculated dynamically
  const totalSeatSurcharge = selectedSeats.reduce((acc, code) => {
    const details = getSeatPriceDetails(code);
    return acc + details.surcharge;
  }, 0);

  const handleSeatClick = (seatCode: string) => {
    // Authenticated check: user must be logged in to select seats
    if (!currentUser && onRequireAuth) {
      onRequireAuth('Please Sign In or Register to select seats and complete flight booking.');
      return;
    }

    if (occupiedSet.has(seatCode)) return;

    if (selectedSeats.includes(seatCode)) {
      onSelectSeats(selectedSeats.filter((s) => s !== seatCode));
    } else {
      if (selectedSeats.length < seatCount) {
        onSelectSeats([...selectedSeats, seatCode]);
      } else {
        if (seatCount === 1) {
          onSelectSeats([seatCode]);
        } else {
          onSelectSeats([...selectedSeats.slice(1), seatCode]);
        }
      }
    }
  };

  const handleAutoPick = (preference?: 'window' | 'aisle' | 'any') => {
    if (!currentUser && onRequireAuth) {
      onRequireAuth('Please Sign In or Register to select seats and complete flight booking.');
      return;
    }

    const picks: string[] = [];
    const preferredRows = classType.includes('Business')
      ? [1, 2, 3]
      : classType.includes('Premium')
      ? [6, 4, 5, 7, 8]
      : [4, 5, 7, 8, 9, 10, 11, 12, 6];
    const fallbackRows = rows.filter((r) => !preferredRows.includes(r));
    const searchRows = [...preferredRows, ...fallbackRows];

    for (const r of searchRows) {
      const formattedRow = r < 10 ? `0${r}` : `${r}`;
      const cols = ['A', 'F', 'C', 'D', 'B', 'E'];
      for (const col of cols) {
        if (preference === 'window' && col !== 'A' && col !== 'F') continue;
        if (preference === 'aisle' && col !== 'C' && col !== 'D') continue;

        const code = `${formattedRow}${col}`;
        if (!occupiedSet.has(code) && !picks.includes(code)) {
          picks.push(code);
          if (picks.length === seatCount) break;
        }
      }
      if (picks.length === seatCount) break;
    }

    if (picks.length < seatCount) {
      for (const r of searchRows) {
        const formattedRow = r < 10 ? `0${r}` : `${r}`;
        for (const col of ['A', 'B', 'C', 'D', 'E', 'F']) {
          const code = `${formattedRow}${col}`;
          if (!occupiedSet.has(code) && !picks.includes(code)) {
            picks.push(code);
            if (picks.length === seatCount) break;
          }
        }
        if (picks.length === seatCount) break;
      }
    }

    onSelectSeats(picks);
  };

  return (
    <div className="bg-slate-950 p-3 sm:p-4 rounded-2xl border border-slate-800 space-y-3 max-w-sm sm:max-w-md mx-auto shadow-xl">
      {/* Authentication Banner */}
      {!currentUser ? (
        <div className="flex items-center justify-between bg-amber-950/50 border border-amber-500/30 px-3 py-2 rounded-xl text-xs text-amber-200 shadow-sm animate-fadeIn">
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="font-semibold text-[11px]">Authentication Required to pick seats</span>
          </div>
          {onRequireAuth && (
            <button
              type="button"
              onClick={() => onRequireAuth('Sign in or Register to select seats & reserve flight.')}
              className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-[10px] rounded-lg shadow transition-colors flex items-center space-x-1 shrink-0"
            >
              <LogIn className="w-3 h-3" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      ) : (
        <div className="flex items-center justify-between bg-slate-900/80 border border-emerald-500/30 px-3 py-1.5 rounded-xl text-[11px] text-emerald-300">
          <div className="flex items-center space-x-1.5 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Authenticated as <strong>{currentUser.firstName} {currentUser.lastName}</strong></span>
          </div>
          <span className="text-[10px] bg-emerald-950 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/30 font-bold font-mono">
            {currentUser.role || 'User'}
          </span>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-xs">
        <div className="flex items-center space-x-1.5 font-bold text-slate-200">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-xs">Cabin Map {flightId ? `(${flightId})` : ''}</span>
        </div>

        {/* Quick Selection Buttons */}
        <div className="flex items-center space-x-1 text-[10px]">
          <span className="text-slate-400 mr-1 hidden sm:inline">Seats: <strong className="text-white font-mono">{seatCount}</strong></span>
          <button
            type="button"
            onClick={() => handleAutoPick('any')}
            className="px-2 py-0.5 bg-slate-900 hover:bg-slate-800 text-blue-400 font-semibold rounded-md border border-slate-700 transition-colors flex items-center space-x-1"
          >
            <Wand2 className="w-3 h-3 text-amber-400" />
            <span>Auto</span>
          </button>
          <button
            type="button"
            onClick={() => handleAutoPick('window')}
            className="px-2 py-0.5 bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold rounded-md border border-slate-700 transition-colors flex items-center space-x-1"
          >
            <Compass className="w-3 h-3 text-blue-400" />
            <span>Window</span>
          </button>
          <button
            type="button"
            onClick={() => handleAutoPick('aisle')}
            className="px-2 py-0.5 bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold rounded-md border border-slate-700 transition-colors"
          >
            <span>Aisle</span>
          </button>
        </div>
      </div>

      {/* Legend - Micro Badges */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px] bg-slate-900/60 p-2 rounded-xl border border-slate-800/80">
        <div className="flex items-center space-x-1">
          <div className="w-2.5 h-2.5 bg-slate-800 border border-slate-700 rounded-sm"></div>
          <span className="text-slate-400">Available</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-2.5 h-2.5 bg-blue-600 rounded-sm flex items-center justify-center text-[7px] text-white font-bold">✓</div>
          <span className="text-blue-300 font-bold">Selected</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-2.5 h-2.5 bg-amber-500/40 border border-amber-400/50 rounded-sm"></div>
          <span className="text-amber-300">Business (+₹2.5k)</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-2.5 h-2.5 bg-emerald-500/40 border border-emerald-400/50 rounded-sm"></div>
          <span className="text-emerald-300">Exit (+₹800)</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-2.5 h-2.5 bg-slate-900 border border-slate-800 rounded-sm flex items-center justify-center text-[7px] text-red-400">🔒</div>
          <span className="text-slate-400">Occupied</span>
        </div>
      </div>

      {/* Compact Aircraft Frame */}
      <div className="bg-slate-900/90 p-3 rounded-2xl border border-slate-800/90 shadow-lg space-y-2 relative">
        {/* Cockpit Cone */}
        <div className="w-24 h-5 mx-auto bg-slate-800 border border-slate-700 rounded-t-full flex items-center justify-center text-[9px] font-mono text-slate-300 font-bold uppercase tracking-wider">
          ✈ Cockpit
        </div>

        {/* Seat Column Header */}
        <div className="flex items-center justify-center space-x-1 sm:space-x-1.5 border-b border-slate-800/80 pb-1 text-[10px] font-mono font-extrabold text-slate-400">
          <span className="w-5 text-center text-slate-600">Row</span>
          <div className="flex items-center space-x-1 sm:space-x-1.5">
            <span className="w-7 sm:w-8 text-center text-blue-400">A</span>
            <span className="w-7 sm:w-8 text-center text-slate-300">B</span>
            <span className="w-7 sm:w-8 text-center text-slate-300">C</span>
          </div>
          <div className="w-5 sm:w-6 text-center text-[8px] text-amber-400/80 font-bold">
            AISLE
          </div>
          <div className="flex items-center space-x-1 sm:space-x-1.5">
            <span className="w-7 sm:w-8 text-center text-slate-300">D</span>
            <span className="w-7 sm:w-8 text-center text-slate-300">E</span>
            <span className="w-7 sm:w-8 text-center text-blue-400">F</span>
          </div>
          <span className="w-5 text-center text-slate-600">Row</span>
        </div>

        {/* High Density Compact Seat Rows */}
        <div className="space-y-1">
          {rows.map((rowNum) => {
            const isBusinessRow = rowNum <= 3;
            const isExitRow = rowNum === 6;
            const formattedRow = rowNum < 10 ? `0${rowNum}` : `${rowNum}`;

            return (
              <div key={rowNum} className="flex items-center justify-center space-x-1 sm:space-x-1.5">
                {/* Left Row Number */}
                <span className="text-[10px] font-mono font-bold text-slate-500 w-5 text-center select-none">
                  {formattedRow}
                </span>

                {/* Left Column Group: A B C */}
                <div className="flex items-center space-x-1 sm:space-x-1.5">
                  {['A', 'B', 'C'].map((col) => {
                    const seatCode = `${formattedRow}${col}`;
                    const isOccupied = occupiedSet.has(seatCode);
                    const isSelected = selectedSeats.includes(seatCode);
                    const priceInfo = getSeatPriceDetails(seatCode);

                    return (
                      <button
                        key={seatCode}
                        type="button"
                        disabled={isOccupied}
                        onMouseEnter={() => setHoveredSeat(seatCode)}
                        onMouseLeave={() => setHoveredSeat(null)}
                        onClick={() => handleSeatClick(seatCode)}
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-[10px] font-mono font-bold transition-all flex items-center justify-center relative shadow-xs ${
                          isSelected
                            ? 'bg-blue-600 text-white shadow-md shadow-blue-600/40 border border-blue-300 scale-105 z-10 font-extrabold'
                            : isOccupied
                            ? 'bg-slate-950 text-red-400/50 border border-slate-800/80 cursor-not-allowed opacity-75'
                            : isBusinessRow
                            ? 'bg-amber-950/40 text-amber-300 border border-amber-600/40 hover:bg-amber-800/60 hover:border-amber-400'
                            : isExitRow
                            ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-600/40 hover:bg-emerald-800/60 hover:border-emerald-400'
                            : 'bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 hover:text-white'
                        }`}
                        title={`${seatCode} (${getSeatPositionType(col)}) - ${priceInfo.priceLabel} - ${isOccupied ? 'Occupied (Booked)' : 'Available'}`}
                      >
                        {isSelected ? (
                          <Check className="w-3.5 h-3.5 text-white font-bold" />
                        ) : isOccupied ? (
                          <Lock className="w-3 h-3 text-red-400/60" />
                        ) : (
                          <span>{seatCode}</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Aisle Spacer */}
                <div className="w-5 sm:w-6 text-center text-[8px] font-mono text-slate-600 select-none">
                  ║
                </div>

                {/* Right Column Group: D E F */}
                <div className="flex items-center space-x-1 sm:space-x-1.5">
                  {['D', 'E', 'F'].map((col) => {
                    const seatCode = `${formattedRow}${col}`;
                    const isOccupied = occupiedSet.has(seatCode);
                    const isSelected = selectedSeats.includes(seatCode);
                    const priceInfo = getSeatPriceDetails(seatCode);

                    return (
                      <button
                        key={seatCode}
                        type="button"
                        disabled={isOccupied}
                        onMouseEnter={() => setHoveredSeat(seatCode)}
                        onMouseLeave={() => setHoveredSeat(null)}
                        onClick={() => handleSeatClick(seatCode)}
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-[10px] font-mono font-bold transition-all flex items-center justify-center relative shadow-xs ${
                          isSelected
                            ? 'bg-blue-600 text-white shadow-md shadow-blue-600/40 border border-blue-300 scale-105 z-10 font-extrabold'
                            : isOccupied
                            ? 'bg-slate-950 text-red-400/50 border border-slate-800/80 cursor-not-allowed opacity-75'
                            : isBusinessRow
                            ? 'bg-amber-950/40 text-amber-300 border border-amber-600/40 hover:bg-amber-800/60 hover:border-amber-400'
                            : isExitRow
                            ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-600/40 hover:bg-emerald-800/60 hover:border-emerald-400'
                            : 'bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 hover:text-white'
                        }`}
                        title={`${seatCode} (${getSeatPositionType(col)}) - ${priceInfo.priceLabel} - ${isOccupied ? 'Occupied (Booked)' : 'Available'}`}
                      >
                        {isSelected ? (
                          <Check className="w-3.5 h-3.5 text-white font-bold" />
                        ) : isOccupied ? (
                          <Lock className="w-3 h-3 text-red-400/60" />
                        ) : (
                          <span>{seatCode}</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Right Row Number */}
                <span className="text-[10px] font-mono font-bold text-slate-500 w-5 text-center select-none">
                  {formattedRow}
                </span>
              </div>
            );
          })}
        </div>

        {/* Tail Indicator */}
        <div className="w-28 h-4 mx-auto bg-slate-800/80 border border-slate-700 rounded-b-lg flex items-center justify-center text-[8px] font-mono font-bold text-slate-400 uppercase tracking-wider">
          Rear Galley ✈
        </div>
      </div>

      {/* Selected Seats & Hovered Seat Card */}
      <div className="bg-slate-900 px-3 py-2 rounded-xl border border-slate-800 text-xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-slate-400 text-[11px]">Selected:</span>
          {selectedSeats.length > 0 ? (
            selectedSeats.map((s) => (
              <span
                key={s}
                className="px-2 py-0.5 bg-blue-600 text-white font-mono font-bold rounded text-[10px] shadow-xs"
              >
                {s}
              </span>
            ))
          ) : (
            <span className="text-amber-400 text-[10px] italic">None selected</span>
          )}
        </div>

        {totalSeatSurcharge > 0 && (
          <div className="text-[10px] font-bold text-amber-300 bg-amber-950/60 border border-amber-500/30 px-2 py-0.5 rounded flex items-center space-x-1">
            <Tag className="w-3 h-3 text-amber-400" />
            <span>Add-on: +₹{totalSeatSurcharge.toLocaleString('en-IN')}</span>
          </div>
        )}
      </div>

      {/* Hover Information Banner */}
      {hoveredSeat && (
        (() => {
          const col = hoveredSeat.substring(2);
          const isOccupied = occupiedSet.has(hoveredSeat);
          const isSelected = selectedSeats.includes(hoveredSeat);
          const priceInfo = getSeatPriceDetails(hoveredSeat);
          const pos = getSeatPositionType(col);

          return (
            <div className="bg-slate-900/90 px-3 py-1.5 rounded-xl border border-blue-500/40 flex items-center justify-between text-[11px] text-slate-200">
              <div className="flex items-center space-x-2">
                <span className="font-mono font-bold text-blue-400 bg-blue-950 px-1.5 py-0.5 rounded border border-blue-500/30">
                  {hoveredSeat}
                </span>
                <span>{priceInfo.tier} • {pos}</span>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                isOccupied
                  ? 'bg-red-950 text-red-400 border border-red-500/30'
                  : isSelected
                  ? 'bg-blue-600 text-white'
                  : 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
              }`}>
                {isOccupied ? 'Occupied / Booked' : isSelected ? 'Selected' : priceInfo.priceLabel}
              </span>
            </div>
          );
        })()
      )}
    </div>
  );
};


