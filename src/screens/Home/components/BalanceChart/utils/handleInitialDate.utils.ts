export const handleInitialRangeDate = (now = new Date()) => {
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();

  return {
    from: new Date(year, month - 3, 1),
    to: new Date(year, month + 1, 0)
  };
};
