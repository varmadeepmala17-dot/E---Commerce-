
// import React from "react";
// import {
//   BrowserRouter as Router,
//   Routes,
//   Route,
//   Link,
//   Navigate,
// } from "react-router-dom";

// import MySlider from "./MySlider";
// import ProductListforMainPage from "./productviews/ProductListforMainPage";

// // Admin
// import AdminMain from "./adminviews/AdminMain";
// import AdminLogin from "./adminviews/AdminLogin";
// import AdminReg from "./adminviews/AdminReg";
// import AdminHome from "./adminviews/AdminHome";

// // Customer
// import CustomerMain from "./customerviews/CustomerMain";
// import CustomerLogin from "./customerviews/CustomerLogin";
// import CustomerReg from "./customerviews/CustomerReg";
// import CustomerHome from "./customerviews/CustomerHome";

// // Vendor
// import VenderMain from "./venderviews/VenderMain";
// import VenderLogin from "./venderviews/VenderLogin";
// import VenderReg from "./venderviews/VenderReg";
// import VenderHome from "./venderviews/VenderHome";
// import ManageProduct from "./productviews/Product";

// //import "./index.css";
// import "./MainPage.css"

// import Bill from "./customerviews/Bill";
// import AdminProtectedRoute from "./components/AdminProtectedRoute";


// function MainPage() {
//   return (
//     <Router>
//       <div className="mainpage">
//         {/* Navigation */}
//         <nav className="main-nav">
//           <Link to="/">Home</Link> <span> | </span>
//           <Link to="/adminmain">Admin</Link> <span> | </span>
//           <Link to="/customermain">Customer</Link> <span> | </span>
//           <Link to="/vendermain">Vendor</Link>
//         </nav>

//         {/* Routes */}
//         <Routes>
//           {/* Home route */}
//           <Route
//             path="/"
//             element={
//               <>
//                 <MySlider />
//                 <ProductListforMainPage />
//               </>
//             }
//           />

//           {/* Admin Nested Routes */}
//         <Route path="/adminmain" element={<AdminMain />}>
//   {/* Default redirect to admin login */}
//   <Route index element={<Navigate to="adminlogin" replace />} />

//   {/* Login and Register */}
//   <Route path="adminlogin" element={<AdminLogin />} />
//   <Route path="adminreg" element={<AdminReg />} />

//   {/* Protected Admin Home */}
//   <Route
//     path="adminhome"
//     element={
//       <AdminProtectedRoute role="admin">
//         <AdminHome />
//       </AdminProtectedRoute>
//     }
//   />
// </Route>


//           {/* Customer Nested Routes */}
//           <Route path="/customermain" element={<CustomerMain />}>
//             {/* Default redirect to customer login */}
//             <Route index element={<Navigate to="customerlogin" replace />} />
//             <Route path="customerlogin" element={<CustomerLogin />} />
//             <Route path="customerreg" element={<CustomerReg />} />
//           </Route>

//           {/* Customer Home (separate) */}
//           <Route path="/customerhome" element={<CustomerHome />} />

//           {/* Vendor Nested Routes */}
//           <Route path="/vendermain" element={<VenderMain />}>
//             {/* Default redirect to vendor login */}
//             <Route index element={<Navigate to="venderlogin" replace />} />
//             <Route path="venderlogin" element={<VenderLogin />} />
//             <Route path="venderreg" element={<VenderReg />} />
//             <Route path="manageproducts" element={<ManageProduct />} />
//           </Route>

//           {/* Vendor Home */}
//           <Route path="/venderhome" element={<VenderHome />} />

//           {/* Fallback */}
//           <Route path="*" element={<Navigate to="/" replace />} />


//           <Route path="/bill" element={<Bill />} /> 


//         </Routes>
//       </div>
//     </Router>
//   );
// }

// export default MainPage;



import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  Navigate,
} from "react-router-dom";

import MySlider from "./MySlider";
import ProductListforMainPage from "./productviews/ProductListforMainPage";

// Admin
import AdminMain from "./adminviews/AdminMain";
import AdminLogin from "./adminviews/AdminLogin";
import AdminReg from "./adminviews/AdminReg";
import AdminHome from "./adminviews/AdminHome";

// Customer
import CustomerMain from "./customerviews/CustomerMain";
import CustomerLogin from "./customerviews/CustomerLogin";
import CustomerReg from "./customerviews/CustomerReg";
import CustomerHome from "./customerviews/CustomerHome";

// Vendor
import VenderMain from "./venderviews/VenderMain";
import VenderLogin from "./venderviews/VenderLogin";
import VenderReg from "./venderviews/VenderReg";
import VenderHome from "./venderviews/VenderHome";
import ManageProduct from "./productviews/Product";

import "./MainPage.css";
import Bill from "./customerviews/Bill";
import AdminProtectedRoute from "./components/AdminProtectedRoute";

function MainPage() {
  return (
    <Router>
      <div className="mainpage">
        {/* Navigation */}
        <nav className="main-nav">
          <Link to="/">Home</Link> <span> | </span>
          <Link to="/adminmain">Admin</Link> <span> | </span>
          <Link to="/customermain">Customer</Link> <span> | </span>
          <Link to="/vendermain">Vendor</Link>
        </nav>

        {/* Routes */}
        <Routes>
          {/* Home route */}
          <Route
            path="/"
            element={
              <>
                <MySlider />
                <ProductListforMainPage />
              </>
            }
          />

          {/* ================= Admin Nested Routes ================= */}
          <Route path="/adminmain" element={<AdminMain />}>
            <Route index element={<Navigate to="adminlogin" replace />} />
            <Route path="adminlogin" element={<AdminLogin />} />
            <Route path="adminreg" element={<AdminReg />} />
            <Route
              path="adminhome"
              element={
                <AdminProtectedRoute role="admin">
                  <AdminHome />
                </AdminProtectedRoute>
              }
            />
          </Route>

          {/* ================= Customer Nested Routes ================= */}
          <Route path="/customermain" element={<CustomerMain />}>
            <Route index element={<Navigate to="customerlogin" replace />} />
            <Route path="customerlogin" element={<CustomerLogin />} />
            <Route path="customerreg" element={<CustomerReg />} />
            <Route
              path="customerhome"
              element={
                <AdminProtectedRoute role="customer">
                  <CustomerHome />
                </AdminProtectedRoute>
              }
            />
          </Route>

          {/* ================= Vendor Nested Routes ================= */}
          <Route path="/vendermain" element={<VenderMain />}>
            <Route index element={<Navigate to="venderlogin" replace />} />
            <Route path="venderlogin" element={<VenderLogin />} />
            <Route path="venderreg" element={<VenderReg />} />
            <Route
              path="venderhome"
              element={
                <AdminProtectedRoute role="vender">
                  <VenderHome />
                </AdminProtectedRoute>
              }
            />
            <Route
              path="manageproducts"
              element={
                <AdminProtectedRoute role="vender">
                  <ManageProduct />
                </AdminProtectedRoute>
              }
            />
          </Route>

          {/* Bill */}
          <Route path="/bill" element={<Bill />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default MainPage;
