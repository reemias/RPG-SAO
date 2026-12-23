import { create } from "zustand";

interface GameStore {
  hp: number;
  stamina: number;
  magicka: number;
  heading: number;
  activeSlot: number;
  moving: boolean;
  setActiveSlot: (slot: number) => void;
  reset: () => void;
  updateMovement: (
    heading: number,
    moving: boolean,
    sprinting: boolean,
    elapsed: number,
  ) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  hp: 100,
  stamina: 100,
  magicka: 85,
  heading: 0,
  activeSlot: 2,
  moving: false,
  setActiveSlot: (activeSlot) => set({ activeSlot }),
  reset: () =>
    set({
      hp: 100,
      stamina: 100,
      magicka: 85,
      heading: 0,
      activeSlot: 2,
      moving: false,
    }),
  updateMovement: (heading, moving, sprinting, elapsed) =>
    set((state) => ({
      heading,
      moving,
      stamina: sprinting
        ? Math.max(10, state.stamina - 18 * elapsed)
        : Math.min(100, state.stamina + 12 * elapsed),
    })),
}));
