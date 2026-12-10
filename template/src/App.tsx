import { Button } from "./components/Button";
import { useCounter } from "./hooks/useCounter";

export const App = () => {
  const { count, increment } = useCounter();

  return (
    <main>
      <h1>React + TypeScript Agent Demo</h1>
      <p aria-live="polite">Count: {count}</p>
      <Button onClick={increment}>Increment</Button>
    </main>
  );
};
