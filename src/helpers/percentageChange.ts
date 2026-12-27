export const percentageChange = (a: number, b: number): string => {
  if (a === 0) {
    return '0.0';
  }

  return (((b / a) * 100) - 100).toLocaleString('en-gb', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
};
