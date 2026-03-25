import { createHashRouter } from "react-router";
import AdminLayout from "../layout/AdminLayout";
import NotFound from "../views/NotFound";
import AdminProduct from "../views/admin/AdminProduct";
import AdminOrder from "../views/admin/AdminOrder";
import AdminOrderDetail from "../views/admin/AdminOrderDetail";
import LoginPage from "../views/LoginPage";
import ProtectedRoute from "../components/ProtectedRoute";

export const router = createHashRouter([
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: "products",
        element: <AdminProduct />,
      },
      {
        path: "orders",
        element: <AdminOrder />,
      },
      {
        path: "orderDetail/:id",
        element: <AdminOrderDetail />,
      },
    ],
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);
