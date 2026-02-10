export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatNumber = (num: number) => {
  return new Intl.NumberFormat("es-AR").format(num);
};

export const getPercentage = (value: number, min: number, max: number) => {
  return ((value - min) / (max - min)) * 100;
};