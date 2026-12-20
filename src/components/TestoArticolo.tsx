import { Fragment } from 'react';

// Rende il grassetto scritto come **testo** dentro un paragrafo.
export const TestoArticolo = ({ testo }: { testo: string }) => {
  const parti = testo.split(/\*\*(.+?)\*\*/g);
  return (
    <>
      {parti.map((p, i) => (i % 2 === 1 ? <strong key={i}>{p}</strong> : <Fragment key={i}>{p}</Fragment>))}
    </>
  );
};
