import { createContext, useContext, useState, type ReactNode } from "react";

import {
  createDemoBatch,
  demoBatches,
  type CoconutBatch,
  type NewBatchInput,
} from "@/lib/cocotrace-data";

interface CocoTraceContextValue {
  batches: CoconutBatch[];
  addBatch: (input: NewBatchInput) => void;
}

const CocoTraceContext = createContext<CocoTraceContextValue | null>(null);

export function CocoTraceProvider({ children }: { children: ReactNode }) {
  const [batches, setBatches] = useState<CoconutBatch[]>(demoBatches);

  const addBatch = (input: NewBatchInput) => {
    setBatches((current) => [createDemoBatch(input, current), ...current]);
  };

  return (
    <CocoTraceContext.Provider value={{ batches, addBatch }}>
      {children}
    </CocoTraceContext.Provider>
  );
}

export function useCocoTrace() {
  const value = useContext(CocoTraceContext);
  if (!value) throw new Error("CocoTraceProvider is missing from the app tree");
  return value;
}