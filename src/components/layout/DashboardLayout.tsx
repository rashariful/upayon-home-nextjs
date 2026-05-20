import { Outlet } from "react-router-dom";

const DashboardLayout = () => {
  return (
    <div className="dashboard">
      {/* sidebar */}
      <aside>Sidebar</aside>

      {/* content */}
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;

// // import Sidebar from "@/pages/Dashboard/Sidebar";
// // import TopNavbarDashboard from "@/pages/Dashboard/TopNavbarDashboard";
// import { Outlet } from "react-router-dom";
// import { useState, useEffect } from "react";

// const DashboardLayout = () => {
//   const [isMobile, setIsMobile] = useState(false);
//   const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

//   useEffect(() => {
//     const checkMobile = () => {
//       setIsMobile(window.innerWidth < 1024);
//     };
//     checkMobile();
//     window.addEventListener("resize", checkMobile);
//     return () => window.removeEventListener("resize", checkMobile);
//   }, []);

//   // Listen for sidebar collapse state (if you have this functionality)
//   useEffect(() => {
//     const handleSidebarState = () => {
//       // You can implement this if your Sidebar component emits collapse state
//       const collapsed = localStorage.getItem("sidebarCollapsed") === "true";
//       setSidebarCollapsed(collapsed);
//     };

//     window.addEventListener("sidebarToggle", handleSidebarState);
//     return () =>
//       window.removeEventListener("sidebarToggle", handleSidebarState);
//   }, []);

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
//       {/* Sidebar */}
//       {/* <Sidebar /> */}

//       {/* Main Content - Adjusted margin based on sidebar state */}
//       <div
//         className={`
//           transition-all duration-300 ease-in-out
//           ${isMobile ? "" : sidebarCollapsed ? "lg:ml-20" : "lg:ml-72"}
//         `}
//       >
//         {/* <TopNavbarDashboard /> */}

//         <main className="pt-14">
//           <div className="">
//             <Outlet />
//           </div>
//         </main>
//       </div>
//     </div>
//   );
// };

// export default DashboardLayout;
