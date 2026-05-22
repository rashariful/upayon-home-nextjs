// hooks/useGtmEvents.ts

"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { pushToDataLayer } from "@/lib/gtm";

type GTMEventData = Record<string, any>;

const safeNum = (v: any) => Number(v || 0);

export const useGtmEvents = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // ========================
  // PAGE VIEW
  // ========================
  useEffect(() => {
    const search = searchParams.toString();

    pushToDataLayer("page_view", {
      page_path: `${pathname}${search ? `?${search}` : ""}`,
    });
  }, [pathname, searchParams]);

  // ========================
  // GENERIC TRACKER
  // ========================
  const trackEvent = (
    event: string,
    data?: GTMEventData
  ) => {
    pushToDataLayer(event, data);
  };

  // ========================
  // PRODUCT VIEW
  // ========================
  const trackContentView = (product: any) => {
    trackEvent("view_item", {
      ecommerce: {
        currency: "BDT",
        value: safeNum(product.price),

        items: [
          {
            item_id: product._id || product.id,
            item_name: product.name,
            price: safeNum(product.price),
          },
        ],
      },
    });
  };

  // ========================
  // PRODUCT LIST
  // ========================
  const trackViewItemList = (products: any[]) => {
    trackEvent("view_item_list", {
      ecommerce: {
        items: products.map((p) => ({
          item_id: p._id || p.id,
          item_name: p.name,
          price: safeNum(p.price),
        })),
      },
    });
  };

  // ========================
  // SELECT ITEM
  // ========================
  const trackSelectItem = (product: any) => {
    trackEvent("select_item", {
      ecommerce: {
        items: [
          {
            item_id: product._id || product.id,
            item_name: product.name,
            price: safeNum(product.price),
          },
        ],
      },
    });
  };

  // ========================
  // ADD TO CART
  // ========================
  const trackAddToCart = (
    product: any,
    qty = 1
  ) => {
    trackEvent("add_to_cart", {
      ecommerce: {
        currency: "BDT",
        value: safeNum(product.price * qty),

        items: [
          {
            item_id: product._id || product.id,
            item_name: product.name,
            price: safeNum(product.price),
            quantity: qty,
          },
        ],
      },
    });
  };

  // ========================
  // REMOVE FROM CART
  // ========================
  const trackRemoveFromCart = (
    product: any,
    qty = 1
  ) => {
    trackEvent("remove_from_cart", {
      ecommerce: {
        currency: "BDT",
        value: safeNum(product.price * qty),

        items: [
          {
            item_id: product._id || product.id,
            item_name: product.name,
            price: safeNum(product.price),
            quantity: qty,
          },
        ],
      },
    });
  };

  // ========================
  // VIEW CART
  // ========================
  const trackViewCart = (cartItems: any[]) => {
    trackEvent("view_cart", {
      ecommerce: {
        currency: "BDT",

        value: cartItems.reduce(
          (sum, i) =>
            sum +
            safeNum(i.product.price) * i.qty,
          0
        ),

        items: cartItems.map((i) => ({
          item_id: i.product._id || i.product.id,
          item_name: i.product.name,
          price: safeNum(i.product.price),
          quantity: i.qty,
        })),
      },
    });
  };

  // ========================
  // BEGIN CHECKOUT
  // ========================
  const trackInitialCheckout = (data: {
    total: number;
    items?: any[];
  }) => {
    trackEvent("begin_checkout", {
      ecommerce: {
        value: safeNum(data.total),
        currency: "BDT",

        items: (data.items ?? []).map((item) => ({
          item_id: item.id || item._id,
          item_name: item.name,
          price: safeNum(item.price),
          quantity: item.quantity,
        })),
      },
    });
  };

  // ========================
  // SHIPPING INFO
  // ========================
  const trackShippingInfo = (data: any) => {
    trackEvent("add_shipping_info", {
      ecommerce: {
        currency: "BDT",
        value: safeNum(data.total),
        shipping_tier: "standard",
        items: data.items || [],
      },
    });
  };

  // ========================
  // PAYMENT INFO
  // ========================
  const trackPaymentInfo = (data: any) => {
    trackEvent("add_payment_info", {
      ecommerce: {
        currency: "BDT",
        value: safeNum(data.total),
        payment_type: data.method,
        items: data.items || [],
      },
    });
  };

  // ========================
  // PURCHASE
  // ========================
  const trackPurchase = (order: any) => {
    trackEvent("purchase", {
      ecommerce: {
        transaction_id:
          order.order_id || order.transaction_id,

        currency: "BDT",

        value: safeNum(order.value),

        items: order.items || [],
      },

      customer: {
        name: order.customer_name,
        phone: order.phone_number,
        area: order.delivery_area,
      },
    });
  };

  return {
    trackEvent,
    trackContentView,
    trackViewItemList,
    trackSelectItem,
    trackAddToCart,
    trackRemoveFromCart,
    trackViewCart,
    trackInitialCheckout,
    trackShippingInfo,
    trackPaymentInfo,
    trackPurchase,
  };
};