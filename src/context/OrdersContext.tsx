/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import type { NewOrder, Order, OrderStatus } from "@/types";
import {
  createOrders as createRequest,
  getBuyerOrders as getBuyerRequest,
  getSellerOrders as getSellerRequest,
  getOrderById as getByIdRequest,
  updateOrderStatus as updateStatusRequest,
  isValidStatusTransition,
} from "@/services/orderService";

interface OrdersContextValue {
  createOrders: (inputs: NewOrder[]) => Promise<Order[]>;
  getBuyerOrders: (buyerId: string) => Promise<Order[]>;
  getSellerOrders: (sellerId: string) => Promise<Order[]>;
  getOrderById: (orderId: string) => Promise<Order | null>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  isValidStatusTransition: (current: OrderStatus, next: OrderStatus) => boolean;
}

const OrdersContext = createContext<OrdersContextValue | null>(null);

export function OrdersProvider({ children }: { children: ReactNode }) {
  const createOrders = useCallback(async (inputs: NewOrder[]) => {
    return createRequest(inputs);
  }, []);

  const getBuyerOrders = useCallback(async (buyerId: string) => {
    return getBuyerRequest(buyerId);
  }, []);

  const getSellerOrders = useCallback(async (sellerId: string) => {
    return getSellerRequest(sellerId);
  }, []);

  const getOrderById = useCallback(async (orderId: string) => {
    return getByIdRequest(orderId);
  }, []);

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      await updateStatusRequest(orderId, status);
    },
    []
  );

  const isValidTransition = useCallback(
    (current: OrderStatus, next: OrderStatus) => {
      return isValidStatusTransition(current, next);
    },
    []
  );

  const value = useMemo(
    () => ({
      createOrders,
      getBuyerOrders,
      getSellerOrders,
      getOrderById,
      updateOrderStatus,
      isValidStatusTransition: isValidTransition,
    }),
    [createOrders, getBuyerOrders, getSellerOrders, getOrderById, updateOrderStatus, isValidTransition]
  );

  return (
    <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>
  );
}

export function useOrders(): OrdersContextValue {
  const context = useContext(OrdersContext);
  if (!context) {
    throw new Error("useOrders must be used within an OrdersProvider");
  }
  return context;
}
