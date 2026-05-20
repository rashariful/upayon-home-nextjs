import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { useEffect } from "react";

import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import { ShopProvider } from "@/context/ShopContext";
import { AuthProvider } from "@/context/AuthContext";

import AppRoutes from "./routes/routes";
import ScrollToTop from "./hooks/ScrollToTop";

import { initGTM } from "./lib/gtm";
import { useGtmEvents } from "./hooks/useGtmEvents";

const queryClient = new QueryClient();

// ✅ Page tracker wrapper
const PageTrackerWrapper = () => {
  useGtmEvents();
  return null;
};

const App = () => {
  // ✅ GTM Init
  useEffect(() => {
    initGTM();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner position="top-right" />

        <BrowserRouter>
          {/* ✅ Auto page tracking */}
          <PageTrackerWrapper />

          <ScrollToTop />

          <AuthProvider>
            <ShopProvider>
              <AppRoutes />
            </ShopProvider>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;

// import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import { BrowserRouter } from "react-router-dom";

// import { Toaster as Sonner } from "@/components/ui/sonner";
// import { Toaster } from "@/components/ui/toaster";
// import { TooltipProvider } from "@/components/ui/tooltip";

// import { ShopProvider } from "@/context/ShopContext";
// import { AuthProvider } from "@/context/AuthContext";
// import AppRoutes from "./routes/routes";
// import ScrollToTop from "./hooks/ScrollToTop";

// import { useEffect } from "react";
// import { initGTM } from "./lib/gtm";
// import { useGtmEvents } from "./hooks/useGtmEvents";

// const queryClient = new QueryClient();

// const App = () => {
//     // ✅ GTM init on app load
//   useEffect(() => {
//     initGTM();
//   }, []);

//   <QueryClientProvider client={queryClient}>
//     <TooltipProvider>
//       <Toaster />
//       <Sonner position="top-right" />

//       <BrowserRouter>
//       {/* Page view auto tracking */}
//           <PageTrackerWrapper />
//       <ScrollToTop/>
//         <AuthProvider>
//           <ShopProvider>
//             <AppRoutes />
//           </ShopProvider>
//         </AuthProvider>
//       </BrowserRouter>
//     </TooltipProvider>
//   </QueryClientProvider>
// }
// // Wrapper to auto-track page views using your custom hook
// const PageTrackerWrapper = () => {
//   useGtmEvents(); // 🔹 auto page_view tracking
//   return null;
// };
// export default App;