import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  ReactNode,
} from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { toast } from "sonner";

export type User = {
  name: string;
  email: string;
  phone?: string;
  address?: string;
};
export type Order = {
  id: string;
  date: string;
  items: { name: string; qty: number; price: number; image: string }[];
  subtotal: number;
  shipping: number;
  total: number;
  status: "Processing" | "Shipped" | "Delivered" | "Cancelled";
  shippingAddress: {
    name: string;
    phone: string;
    address: string;
    city: string;
  };
  payment: string;
};

type Account = User & { password: string };

type Ctx = {
  user: User | null;
  orders: Order[];
  login: (email: string, password: string) => boolean;
  register: (a: Account) => boolean;
  logout: () => void;
  updateProfile: (u: Partial<User>) => void;
  addOrder: (o: Order) => void;
};

const AuthCtx = createContext<Ctx | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useLocalStorage<User | null>("bchb-user", null);
  const [accounts, setAccounts] = useLocalStorage<Account[]>(
    "bchb-accounts",
    [],
  );
  const [orders, setOrders] = useLocalStorage<Order[]>("bchb-orders", []);

  const login = useCallback(
    (email: string, password: string) => {
      const a = accounts.find(
        (x) =>
          x.email.toLowerCase() === email.toLowerCase() &&
          x.password === password,
      );
      if (!a) {
        toast.error("Invalid email or password");
        return false;
      }
      const { password: _p, ...u } = a;
      setUser(u);
      toast.success(`Welcome back, ${u.name}!`);
      return true;
    },
    [accounts, setUser],
  );

  const register = useCallback(
    (a: Account) => {
      if (
        accounts.some((x) => x.email.toLowerCase() === a.email.toLowerCase())
      ) {
        toast.error("Email already registered");
        return false;
      }
      setAccounts([...accounts, a]);
      const { password: _p, ...u } = a;
      setUser(u);
      toast.success(`Account created. Welcome, ${u.name}!`);
      return true;
    },
    [accounts, setAccounts, setUser],
  );

  const logout = useCallback(() => {
    setUser(null);
    toast("Signed out");
  }, [setUser]);

  const updateProfile = useCallback(
    (patch: Partial<User>) => {
      if (!user) return;
      const updated = { ...user, ...patch };
      setUser(updated);
      setAccounts(
        accounts.map((a) => (a.email === user.email ? { ...a, ...patch } : a)),
      );
      toast.success("Profile updated");
    },
    [user, setUser, accounts, setAccounts],
  );

  const addOrder = useCallback(
    (o: Order) => setOrders([o, ...orders]),
    [orders, setOrders],
  );

  const value = useMemo<Ctx>(
    () => ({ user, orders, login, register, logout, updateProfile, addOrder }),
    [user, orders, login, register, logout, updateProfile, addOrder],
  );
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
};

export const useAuth = () => {
  const c = useContext(AuthCtx);
  if (!c) throw new Error("useAuth must be inside AuthProvider");
  return c;
};
