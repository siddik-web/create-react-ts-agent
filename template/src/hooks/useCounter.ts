import { useCallback, useState } from "react";

export interface UseCounter {
  count: number;
  increment: () => void;
  reset: () => void;
}

export const useCounter = (initial = 0): UseCounter => {
  const [count, setCount] = useState<number>(initial);

  const increment = useCallback(() => setCount((c) => c + 1), []);
  const reset = useCallback(() => setCount(initial), [initial]);

  return { count, increment, reset };
};
