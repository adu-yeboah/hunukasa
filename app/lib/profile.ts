import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import AsyncStorage from "@react-native-async-storage/async-storage";

/* Local profile - name + daily goal. On-device only (no account). */

type ProfileState = { name: string; goal: string; setName: (n: string) => void; setGoal: (g: string) => void };

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      name: "Friend",
      goal: "casual",
      setName: (name) => set({ name: name.trim() || "Friend" }),
      setGoal: (goal) => set({ goal }),
    }),
    { name: "hunukasa-profile", storage: createJSONStorage(() => AsyncStorage) }
  )
);

export const useProfileName = () => useProfileStore((s) => s.name);
