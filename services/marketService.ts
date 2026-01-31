
// Fallback local mock prices if API fails or for immediate feedback
export const getMockPrice = (symbol: string): number => {
  const base = symbol.charCodeAt(0) * 2;
  return base + (Math.random() * 10 - 5);
};
