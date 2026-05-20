import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const PrivateRoute = ({ children }: any) => {
  const { user, loading } = useAuth();
  console.log(user, "prive route")
  const location = useLocation();

  // auth check complete না হওয়া পর্যন্ত wait
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading...
      </div>
    );
  }

  // login না থাকলে redirect
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return children;
};

export default PrivateRoute;

// import { Navigate, useLocation } from "react-router-dom";
// import { isAuthenticated } from "@/utils/auth";

// const PrivateRoute = ({ children }: any) => {
//   const location = useLocation();

//   if (!isAuthenticated()) {
//     return (
//       <Navigate
//         to="/login"
//         replace
//         state={{ from: location.pathname }}
//       />
//     );
//   }

//   return children;
// };

// export default PrivateRoute;


// import { Navigate } from "react-router-dom";
// import { isAuthenticated } from "@/utils/auth";

// const PrivateRoute = ({ children }: any) => {

//   if (!isAuthenticated()) {
//     return <Navigate to="/login" replace />;
//   }

//   return children;
// };

// export default PrivateRoute;