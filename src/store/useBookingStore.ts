import { create } from "zustand";
import { persist } from "zustand/middleware";
import { City } from "@/lib/movies";

export interface BookedTicket {
  id: string;
  movieId: string;
  movieTitle: string;
  theatreName: string;
  city: City;
  dayLabel: string;
  showTime: string;
  format: string;
  language: string;
  seats: string[];
  snacks: Array<{ name: string; qty: number; price: number }>;
  totalAmount: number;
  bookedAt: string;
}

interface BookingState {
  city: City;
  selectedDayKey: string;
  userSignedIn: boolean;
  userName: string;
  hdMode: boolean;
  houseLights: boolean;
  tickets: BookedTicket[];
  setCity: (city: City) => void;
  setSelectedDayKey: (dayKey: string) => void;
  toggleSignIn: () => void;
  setHdMode: (hd: boolean) => void;
  setHouseLights: (on: boolean) => void;
  addTicket: (ticket: BookedTicket) => void;
  removeTicket: (id: string) => void;
}

const DEFAULT_DAY_KEY = new Date(2026, 11, 17).toISOString().slice(0, 10);

export const useBookingStore = create<BookingState>()(
  persist(
    (set) => ({
      city: "Chennai",
      selectedDayKey: DEFAULT_DAY_KEY,
      userSignedIn: false,
      userName: "Karthik",
      hdMode: true,
      houseLights: false,
      tickets: [],
      setCity: (city) => set({ city }),
      setSelectedDayKey: (selectedDayKey) => set({ selectedDayKey }),
      toggleSignIn: () => set((s) => ({ userSignedIn: !s.userSignedIn })),
      setHdMode: (hdMode) => set({ hdMode }),
      setHouseLights: (houseLights) => set({ houseLights }),
      addTicket: (ticket) => set((s) => ({ tickets: [ticket, ...s.tickets] })),
      removeTicket: (id) =>
        set((s) => ({ tickets: s.tickets.filter((t) => t.id !== id) })),
    }),
    {
      name: "cineverse-store-v1",
      partialize: (state) => ({
        city: state.city,
        userSignedIn: state.userSignedIn,
        tickets: state.tickets,
      }),
    }
  )
);
