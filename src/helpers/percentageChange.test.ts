describe('percentageChange', () => {
  it('should calculate the percentage increase correctly', () => {
    expect(percentageChange(100, 150)).toBe('50.0');
  });

  it('should calculate the percentage decrease correctly', () => {
    expect(percentageChange(100, 50)).toBe('-50.0');
  });

  it('should handle zero values', () => {
    expect(percentageChange(0, 100)).toBe('0.0');
    expect(percentageChange(100, 0)).toBe('-100.0');
  });
});
