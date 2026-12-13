import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import { productsApi } from '../api/client';

const ProductsContext = createContext(null);

const initial = { items: [], status: 'idle', error: null };

function reducer(state, action) {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, status: 'loading', error: null };
    case 'FETCH_SUCCESS':
      return { items: action.items, status: 'ready', error: null };
    case 'FETCH_ERROR':
      return { ...state, status: 'error', error: action.error };
    case 'ADDED':
      return { ...state, items: [...state.items, action.product] };
    case 'UPDATED':
      return { ...state, items: state.items.map((p) => (p.id === action.product.id ? action.product : p)) };
    case 'REMOVED':
      return { ...state, items: state.items.filter((p) => p.id !== action.id) };
    default:
      return state;
  }
}

export function ProductsProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initial);

  const refresh = useCallback(async () => {
    dispatch({ type: 'FETCH_START' });
    try {
      dispatch({ type: 'FETCH_SUCCESS', items: await productsApi.list() });
    } catch (err) {
      dispatch({ type: 'FETCH_ERROR', error: err.message });
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const actions = useMemo(
    () => ({
      refresh,
      async createProduct(dto) {
        const product = await productsApi.create(dto);
        dispatch({ type: 'ADDED', product });
        return product;
      },
      async updateProduct(id, dto) {
        const product = await productsApi.update(id, dto);
        dispatch({ type: 'UPDATED', product });
        return product;
      },
      async deleteProduct(id) {
        await productsApi.remove(id);
        dispatch({ type: 'REMOVED', id });
      },
    }),
    [refresh],
  );

  const tags = useMemo(
    () => [...new Set(state.items.map((p) => p.tag).filter(Boolean))].sort(),
    [state.items],
  );

  const value = useMemo(() => ({ ...state, tags, ...actions }), [state, tags, actions]);
  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>;
}

export const useProducts = () => useContext(ProductsContext);
