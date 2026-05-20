import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { pushToDataLayer } from "../lib/gtm";

type GTMEventData = Record<string, any>;

const safeNum = (v: any) => Number(v || 0);

export const useGtmEvents = () => {
  const location = useLocation();

  // ========================
  // PAGE VIEW
  // ========================
  useEffect(() => {
    pushToDataLayer("page_view", {
      page_path: location.pathname + location.search,
    });
  }, [location.pathname]);

  // ========================
  // GENERIC TRACKER
  // ========================
  const trackEvent = (event: string, data?: GTMEventData) => {
    pushToDataLayer(event, data);
  };

  // ========================
  // PRODUCT VIEW (SINGLE ITEM)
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
  // PRODUCT LIST IMPRESSION
  // ========================
  const trackViewItemList = (products: any[]) => {
    trackEvent("view_item_list", {
      ecommerce: {
        items: products.map((p) => ({
          item_id: p._id,
          item_name: p.name,
          price: safeNum(p.price),
        })),
      },
    });
  };

  // ========================
  // SELECT ITEM (CLICK PRODUCT)
  // ========================
  const trackSelectItem = (product: any) => {
    trackEvent("select_item", {
      ecommerce: {
        items: [
          {
            item_id: product._id,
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
  const trackAddToCart = (product: any, qty = 1) => {
    trackEvent("add_to_cart", {
      ecommerce: {
        currency: "BDT",
        value: safeNum(product.price * qty),
        items: [
          {
            item_id: product._id,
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
  const trackRemoveFromCart = (product: any, qty = 1) => {
    trackEvent("remove_from_cart", {
      ecommerce: {
        currency: "BDT",
        value: safeNum(product.price * qty),
        items: [
          {
            item_id: product._id,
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
          (sum, i) => sum + safeNum(i.product.price) * i.qty,
          0
        ),
        items: cartItems.map((i) => ({
          item_id: i.product._id,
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
      value: data.total,
      currency: "BDT",
      items: (data.items ?? []).map((item) => ({
        item_id: item.id,
        item_name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
    },
  });
};
  // const trackInitialCheckout = (cart: any[]) => {
  //   trackEvent("begin_checkout", {
  //     ecommerce: {
  //       currency: "BDT",
  //       value: cart.reduce(
  //         (sum, i) => sum + safeNum(i.product.price) * i.qty,
  //         0
  //       ),
  //       items: cart.map((i) => ({
  //         item_id: i.product._id,
  //         item_name: i.product.name,
  //         price: safeNum(i.product.price),
  //         quantity: i.qty,
  //       })),
  //     },
  //   });
  // };

  // ========================
  // SHIPPING INFO
  // ========================
  const trackShippingInfo = (data: any) => {
    trackEvent("add_shipping_info", {
      ecommerce: {
        currency: "BDT",
        value: data.total,
        shipping_tier: "standard",
        items: data.items,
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
        value: data.total,
        payment_type: data.method,
        items: data.items,
      },
    });
  };

  // ========================
  // PURCHASE (FINAL)
  // ========================
  const trackPurchase = (order: any) => {
    trackEvent("purchase", {
      ecommerce: {
        transaction_id: order.order_id,
        currency: "BDT",
        value: order.value,
        items: order.items,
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








// import { useEffect } from "react";
// import { useLocation } from "react-router-dom";
// import { pushToDataLayer } from "../lib/gtm";

// type GTMEventData = Record<string, any>;

// export const useGtmEvents = () => {
//   const location = useLocation();

//   // 🔹 PAGE VIEW
//   useEffect(() => {
//     const url = location.pathname + location.search;

//     // console.log("📄 GTM page_view:", url);

//     pushToDataLayer("page_view", {
//       page_path: url,
//     });
//   }, [location]);

//   // 🔹 Generic
//   const trackEvent = (event: string, data?: GTMEventData) => {
//     // console.log(`📊 GTM Event: ${event}`, data);

//     pushToDataLayer(event, data);
//   };

//   // 🔹 VIEW ITEM
//   const trackContentView = (product: {
//     id: string;
//     name?: string;
//     price?: number;
//   }) => {
//     trackEvent("view_item", {
//       ecommerce: {
//         items: [
//           {
//             item_id: product.id,
//             item_name: product.name,
//             price: product.price,
//           },
//         ],
//       },
//     });
//   };

//   // 🔹 ADD TO CART
//   const trackAddToCart = (product: {
//     id: string;
//     name: string;
//     price: number;
//     quantity?: number;
//   }) => {
//     trackEvent("add_to_cart", {
//       ecommerce: {
//         items: [
//           {
//             item_id: product.id,
//             item_name: product.name,
//             price: product.price,
//             quantity: product.quantity || 1,
//           },
//         ],
//       },
//     });
//   };

//   // 🔹 BEGIN CHECKOUT
//   const trackInitialCheckout = (cart: {
//     total: number;
//     items: any[];
//   }) => {
//     trackEvent("begin_checkout", {
//       ecommerce: {
//         value: cart.total,
//         currency: "BDT",
//         items: cart.items.map((item) => ({
//           item_id: item.id,
//           item_name: item.name,
//           price: item.price,


//           quantity: item.quantity,
//         })),
//       },
//     });
//   };

//   // 🔹 ✅ PURCHASE (FINAL – GA4 CORRECT)
//   const trackPurchase = (order: {
//     order_id: string;
//     value: number;
//     currency?: string;
//     items: any[];
//     customer_name: string;
//     phone_number: string;
//     delivery_area: string;
//   }) => {
//     const payload = {
//       ecommerce: {
//         transaction_id: order.order_id,
//         value: order.value,
//         currency: order.currency || "BDT",
//         items: order.items.map((item) => ({
//           item_id: item.id,
//           item_name: item.name,
//           price: item.price,
//           quantity: item.quantity,
//         })),
//       },
//       customer_name: order.customer_name,
//       phone_number: order.phone_number,
//       delivery_area: order.delivery_area,
//     };

//     // console.log("💰 GTM PURCHASE EVENT:", payload);

//     pushToDataLayer("purchase", payload);
//   };

//   return {
//     trackEvent,
//     trackContentView,
//     trackAddToCart,
//     trackInitialCheckout,
//     trackPurchase,
//   };
// };
