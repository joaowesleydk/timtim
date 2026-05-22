import React, { createContext, useContext, useEffect, useReducer } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { format } from "date-fns";

export type Flavor = {
  id: string;
  name: string;
  costPerUnit: number;
  salePrice: number;
  stock: number;
};

export type Client = {
  id: string;
  name: string;
  phone: string;
  debt: number;
};

export type Order = {
  id: string;
  clientId: string;
  date: string;
  items: { flavorId: string; qty: number; price: number }[];
  paymentMethod: "pix" | "card" | "cash" | "pending";
  status: "active" | "done";
  total: number;
};

export type ProductionEntry = {
  id: string;
  date: string;
  flavorId: string;
  qty: number;
};

export type ExpenseEntry = {
  id: string;
  date: string;
  category: "ingredients" | "packaging" | "other";
  description: string;
  amount: number;
};

type State = {
  flavors: Flavor[];
  clients: Client[];
  orders: Order[];
  production: ProductionEntry[];
  expenses: ExpenseEntry[];
  userName: string;
  isLoggedIn: boolean;
};

type Action =
  | { type: "LOAD"; payload: State }
  | { type: "ADD_FLAVOR"; payload: Flavor }
  | { type: "UPDATE_FLAVOR"; payload: Flavor }
  | { type: "DELETE_FLAVOR"; payload: string }
  | { type: "ADD_CLIENT"; payload: Client }
  | { type: "UPDATE_CLIENT"; payload: Client }
  | { type: "DELETE_CLIENT"; payload: string }
  | { type: "ADD_ORDER"; payload: Order }
  | { type: "UPDATE_ORDER"; payload: Order }
  | { type: "DELETE_ORDER"; payload: string }
  | { type: "ADD_PRODUCTION"; payload: ProductionEntry }
  | { type: "DELETE_PRODUCTION"; payload: string }
  | { type: "ADD_EXPENSE"; payload: ExpenseEntry }
  | { type: "DELETE_EXPENSE"; payload: string }
  | { type: "SET_USERNAME"; payload: string }
  | { type: "SET_LOGGED_IN"; payload: boolean };

const initialState: State = {
  flavors: [],
  clients: [],
  orders: [],
  production: [],
  expenses: [],
  userName: "",
  isLoggedIn: false,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "LOAD": return action.payload;
    case "ADD_FLAVOR": return { ...state, flavors: [...state.flavors, action.payload] };
    case "UPDATE_FLAVOR": return { ...state, flavors: state.flavors.map(f => f.id === action.payload.id ? action.payload : f) };
    case "DELETE_FLAVOR": return { ...state, flavors: state.flavors.filter(f => f.id !== action.payload) };
    case "ADD_CLIENT": return { ...state, clients: [...state.clients, action.payload] };
    case "UPDATE_CLIENT": return { ...state, clients: state.clients.map(c => c.id === action.payload.id ? action.payload : c) };
    case "DELETE_CLIENT": return { ...state, clients: state.clients.filter(c => c.id !== action.payload) };
    case "ADD_ORDER": return { ...state, orders: [...state.orders, action.payload] };
    case "UPDATE_ORDER": return { ...state, orders: state.orders.map(o => o.id === action.payload.id ? action.payload : o) };
    case "DELETE_ORDER": return { ...state, orders: state.orders.filter(o => o.id !== action.payload) };
    case "ADD_PRODUCTION": return { ...state, production: [...state.production, action.payload] };
    case "DELETE_PRODUCTION": return { ...state, production: state.production.filter(p => p.id !== action.payload) };
    case "ADD_EXPENSE": return { ...state, expenses: [...state.expenses, action.payload] };
    case "DELETE_EXPENSE": return { ...state, expenses: state.expenses.filter(e => e.id !== action.payload) };
    case "SET_USERNAME": return { ...state, userName: action.payload };
    case "SET_LOGGED_IN": return { ...state, isLoggedIn: action.payload };
    default: return state;
  }
}

const AppContext = createContext<{ state: State; dispatch: React.Dispatch<Action> } | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    AsyncStorage.getItem("timtim_v3").then(raw => {
      if (raw) dispatch({ type: "LOAD", payload: JSON.parse(raw) });
    });
  }, []);

  useEffect(() => {
    AsyncStorage.setItem("timtim_v3", JSON.stringify(state));
  }, [state]);

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be inside AppProvider");
  return ctx;
}

export const today = () => format(new Date(), "yyyy-MM-dd");
export const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

export const C = {
  primary: "#E8547A",       // rosa principal
  primaryLight: "#FFF0F3",  // rosa claro
  wine: "#3D0A1E",          // vinho escuro (botões principais)
  wineLight: "#F5E8EC",     // vinho claro
  bg: "#FDF6F0",            // creme (fundo)
  card: "#FFFFFF",
  border: "#EDE8E3",        // borda suave creme
  text: "#1A1A2E",
  textSub: "#9B9BB4",
  green: "#27AE60",
  greenLight: "#E8F8EF",
  orange: "#F4A261",
  orangeLight: "#FEF3E8",
  red: "#E74C3C",
  redLight: "#FDECEA",
  purple: "#7C5CBF",
  purpleLight: "#F0EBFF",
  navBg: "#FFFFFF",
  shadow: "#D4B8BE",
  accent: "#F4A261",
};
