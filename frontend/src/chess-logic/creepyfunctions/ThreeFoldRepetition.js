// positionKeys: one key per position reached so far, including the starting one
export const checkThreefoldRepetition = (positionKeys) => {
  const latest = positionKeys[positionKeys.length - 1];
  return positionKeys.filter(key => key === latest).length >= 3;
};
