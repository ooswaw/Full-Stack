// One place to rename the store, change the currency or edit contact details.
export const SITE = {
  name: 'Moss & Wick',
  tagline: 'Scented candles for quieter evenings',
  email: 'hello@mossandwick.example',
  phone: '+92 300 0000000',
  address: 'Your store address, City, Pakistan',
  hours: 'Monday to Saturday, 10am to 7pm',
  currency: 'Rs',
};

export const formatPrice = (value) =>
  `${SITE.currency} ${Number(value || 0).toLocaleString('en-PK', { maximumFractionDigits: 2 })}`;
