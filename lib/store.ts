import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, User } from './types';

// ---------------------------------------------------------------------------
// Auth store
// ---------------------------------------------------------------------------
interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      setAuth: (user, token) => set({ user, token }),
      clearAuth: () => set({ user: null, token: null }),
    }),
    { name: 'auth-storage' }
  )
);

// ---------------------------------------------------------------------------
// Cart store
// ---------------------------------------------------------------------------
interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  itemCount: () => number;
  subtotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (incoming) => {
        const { items } = get();
        const existing = items.find((i) => i.id === incoming.id);
        if (existing) {
          set({
            items: items.map((i) =>
              i.id === incoming.id
                ? { ...i, quantity: i.quantity + (incoming.quantity ?? 1) }
                : i
            ),
          });
        } else {
          set({ items: [...items, { ...incoming, quantity: incoming.quantity ?? 1 }] });
        }
      },

      removeItem: (id) => set({ items: get().items.filter((i) => i.id !== id) }),

      updateQuantity: (id, quantity) => {
        if (quantity < 1) return;
        set({ items: get().items.map((i) => (i.id === id ? { ...i, quantity } : i)) });
      },

      clearCart: () => set({ items: [] }),

      itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    { name: 'cart-storage' }
  )
);
