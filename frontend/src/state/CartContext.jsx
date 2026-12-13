import { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { load, save } from './storage';

const CartContext = createContext(null);
const KEY = 'moss-wick-cart';

const initial = { lines: [], giftWrap: false, giftNote: '' };

function reducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const { product, qty } = action;
      const exists = state.lines.find((l) => l.id === product.id);
      const lines = exists
        ? state.lines.map((l) => (l.id === product.id ? { ...l, qty: l.qty + qty } : l))
        : [...state.lines, { id: product.id, name: product.name, price: product.price, tag: product.tag, img: product.img, qty }];
      return { ...state, lines };
    }
    case 'SET_QTY':
      return {
        ...state,
        lines: state.lines
          .map((l) => (l.id === action.id ? { ...l, qty: action.qty } : l))
          .filter((l) => l.qty > 0),
      };
    case 'REMOVE':
      return { ...state, lines: state.lines.filter((l) => l.id !== action.id) };
    case 'SET_GIFT':
      return { ...state, giftWrap: action.giftWrap, giftNote: action.giftNote ?? state.giftNote };
    case 'CLEAR':
      return initial;
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initial, (base) => ({ ...base, ...load(KEY, {}) }));
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    save(KEY, state);
  }, [state]);

  const value = useMemo(() => {
    const count = state.lines.reduce((n, l) => n + l.qty, 0);
    const subtotal = state.lines.reduce((sum, l) => sum + l.price * l.qty, 0);
    return {
      ...state,
      count,
      subtotal,
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      addItem: (product, qty = 1) => dispatch({ type: 'ADD', product, qty }),
      setQty: (id, qty) => dispatch({ type: 'SET_QTY', id, qty }),
      removeItem: (id) => dispatch({ type: 'REMOVE', id }),
      setGift: (giftWrap, giftNote) => dispatch({ type: 'SET_GIFT', giftWrap, giftNote }),
      clear: () => dispatch({ type: 'CLEAR' }),
    };
  }, [state, drawerOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
