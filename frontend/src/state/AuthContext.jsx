import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { customersApi } from '../api/client';
import { load, save } from './storage';
const AuthContext = createContext(null);
const KEY = 'moss-wick-customer';
function reducer(state, action) {
  switch (action.type) {
    case 'SET_CUSTOMER': return { customer: action.customer };
    case 'LOGOUT': return { customer: null };
    default: return state;
  }
}
export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, () => ({ customer: localStorage.getItem('moss-wick-token') ? load(KEY, null) : null }));
  useEffect(() => { save(KEY, state.customer); }, [state.customer]);
  const value = useMemo(() => ({
    customer: state.customer,
    isLoggedIn: Boolean(state.customer),
    async login(email, password) {
      const res = await customersApi.login({ email, password });
      localStorage.setItem('moss-wick-token', res.token);
      dispatch({ type: 'SET_CUSTOMER', customer: res.customer });
      return res.customer;
    },
    async register(dto) {
      const result = await customersApi.register(dto);
      localStorage.setItem('moss-wick-token', result.token);
      const { token, ...customer } = result;
      dispatch({ type: 'SET_CUSTOMER', customer });
      return customer;
    },
    async updateProfile(dto) {
      const customer = await customersApi.update(state.customer.id, dto);
      dispatch({ type: 'SET_CUSTOMER', customer });
      return customer;
    },
    async deleteAccount() {
      await customersApi.remove(state.customer.id);
      localStorage.removeItem('moss-wick-token');
      dispatch({ type: 'LOGOUT' });
    },
    logout() {
      localStorage.removeItem('moss-wick-token');
      dispatch({ type: 'LOGOUT' });
    },
  }), [state.customer]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
