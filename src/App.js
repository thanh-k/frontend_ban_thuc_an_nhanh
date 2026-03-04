// src/App.js
import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";
import "./App.css";

import Layout from "./components/client/layout/Layout";
import KioskLayout from "./components/kiosk/KioskLayout"; // ✅ thêm

// Cart context (CLIENT)
import { CartProvider } from "./components/client/context/CartContext";
// Auth context (ADMIN / OWNER / BRANCH / STAFF)
import { AuthProvider, useAuth } from "./components/admin/context/AuthContext";

// ============= CLIENT PAGES =============
import HomePage from "./pages/client/HomePage";
import AboutPage from "./pages/client/AboutPage";
import MenuPage from "./pages/client/MenuPage";
import MenuPageLite from "./pages/client/MenuPageLite";

// ============= KIOSK PAGES =============
import KioskMenuPage from "./pages/kiosk/KioskMenuPage";
import KioskCartPage from "./pages/kiosk/KioskCartPage";

import BlogListPage from "./pages/client/BlogListPage";
import BlogDetailPage from "./pages/client/BlogDetailPage";
import ContactPage from "./pages/client/ContactPage";
import SearchPage from "./pages/client/SearchPage";
import BookingPage from "./pages/client/BookingPage";
import NotFoundPage from "./pages/client/NotFoundPage";
import CartPage from "./pages/client/CartPage";
import PaymentResultPage from "./pages/client/PaymentResultPage";

// ----- ADMIN CORE PAGES -----
import AdminDashboardPage from "./pages/admin/core/Dashboard/AdminDashboardPage";
import AdminBlogsPage from "./pages/admin/core/Blogs/AdminBlogsPage";

import AdminContactsPage from "./pages/admin/core/Contacts/AdminContactsPage";
import AdminContactDetailPage from "./pages/admin/core/Contacts/AdminContactDetailPage";

import AdminAccountCreatePage from "./pages/admin/core/Account/AdminAccountCreatePage";
import AdminAccountsPage from "./pages/admin/core/Account/AdminAccountsPage";
import AdminAccountEditPage from "./pages/admin/core/Account/AdminAccountEditPage";

import AdminOrdersPage from "./pages/admin/core/Orders/AdminOrdersPage";

import AdminMenusPage from "./pages/admin/core/Menu/AdminMenusPage";
import AdminMenuCreatePage from "./pages/admin/core/Menu/AdminMenuCreatePage";
import AdminMenuEditPage from "./pages/admin/core/Menu/AdminMenuEditPage";

import AdminCategoriesPage from "./pages/admin/core/Categories/AdminCategoriesPage";
import AdminCategoryCreatePage from "./pages/admin/core/Categories/AdminCategoryCreatePage";
import AdminCategoryEditPage from "./pages/admin/core/Categories/AdminCategoryEditPage";

import AdminCouponsPage from "./pages/admin/core/Coupons/AdminCouponsPage";
import AdminCouponCreatePage from "./pages/admin/core/Coupons/AdminCouponCreatePage";
import AdminCouponEditPage from "./pages/admin/core/Coupons/AdminCouponEditPage";

import AdminCombosPage from "./pages/admin/core/Combos/AdminCombosPage";
import AdminComboCreatePage from "./pages/admin/core/Combos/AdminComboCreatePage";
import AdminComboEditPage from "./pages/admin/core/Combos/AdminComboEditPage";

import AdminReservationsPage from "./pages/admin/core/Reservations/AdminReservationsPage";
import AdminReservationDetailPage from "./pages/admin/core/Reservations/AdminReservationDetailPage";

import AdminShiftWeekPage from "./pages/admin/core/Shifts/ShiftWeekPage";
import AdminPayrollMonthPage from "./pages/admin/core/Shifts/ShiftMonthPayrollPage";

// ============= OWNER PAGES =============
import OwnerDashboardPage from "./pages/admin/owner_staff_branch/owner/OwnerDashboardPage";
import OwnerStoresPage from "./pages/admin/owner_staff_branch/owner/OwnerStoresPage";
import OwnerSummaryReportsPage from "./pages/admin/owner_staff_branch/owner/OwnerSummaryReportsPage";
import OwnerPaymentsPage from "./pages/admin/owner_staff_branch/owner/OwnerPaymentsPage";
import OwnerShiftWeekPage from "./pages/admin/owner_staff_branch/owner/Shifts/ShiftWeekPage";
import OwnerPayrollMonthPage from "./pages/admin/owner_staff_branch/owner/Shifts/ShiftMonthPayrollPage";

// ============= BRANCH PAGES =============
import BranchDashboardPage from "./pages/admin/owner_staff_branch/branch/BranchDashboardPage";
import BranchMenuPage from "./pages/admin/owner_staff_branch/branch/BranchMenuPage";
import BranchPromotionsPage from "./pages/admin/owner_staff_branch/branch/BranchPromotionsPage";
import BranchFeedbackPage from "./pages/admin/owner_staff_branch/branch/BranchFeedbackPage";
import BranchReservationsPage from "./pages/admin/owner_staff_branch/branch/BranchReservationsPage";
import BranchReportsPage from "./pages/admin/owner_staff_branch/branch/BranchReportsPage";
import BranchShiftRegisterPage from "./pages/admin/owner_staff_branch/branch/Shifts/ShiftRegisterPage";
import BranchShiftMyWeekPage from "./pages/admin/owner_staff_branch/branch/Shifts/ShiftMyWeekPage";

// ============= STAFF PAGES =============
import StaffDashboardPage from "./pages/admin/owner_staff_branch/staff/StaffDashboardPage";
import StaffOrderForCustomerPage from "./pages/admin/owner_staff_branch/staff/StaffOrderForCustomerPage";
import StaffOutOfStockPage from "./pages/admin/owner_staff_branch/staff/StaffOutOfStockPage";
import StaffUpcomingReservationsPage from "./pages/admin/owner_staff_branch/staff/StaffUpcomingReservationsPage";
import StaffTableOrdersPage from "./pages/admin/owner_staff_branch/staff/StaffTableOrdersPage";
import StaffShiftRegisterPage from "./pages/admin/owner_staff_branch/staff/Shifts/RegisterShiftPage";
import StaffShiftMyWeekPage from "./pages/admin/owner_staff_branch/staff/Shifts/ShiftMyWeekPage";

// ============= AUTH PAGE =============
import AuthLoginPage from "./pages/admin/AuthLoginPage";

/**
 * ✅ Map role -> dashboard path
 * API trả user.role (ADMIN/OWNER/BRANCH/STAFF) hoặc user.role_code
 */
const getHomeByRole = (user) => {
  const role = user?.role || user?.role_code;
  switch (role) {
    case "ADMIN":
      return "/admin";
    case "OWNER":
      return "/owner";
    case "BRANCH":
      return "/branch";
    case "STAFF":
      return "/staff";
    default:
      return "/admin";
  }
};

/**
 * ✅ Bắt buộc login cho route admin/owner/branch/staff
 * allowedRoles = danh sách role được phép vào zone này
 */
const RequireLogin = ({ children, allowedRoles }) => {
  const { isLoggedIn, user } = useAuth();

  if (!isLoggedIn || !user) {
    return <Navigate to="/login" replace />;
  }

  const role = user.role || user.role_code;

  if (
    allowedRoles &&
    Array.isArray(allowedRoles) &&
    role &&
    !allowedRoles.includes(role)
  ) {
    return <NotFoundPage />;
  }

  return children;
};

/**
 * ✅ Nếu đã login rồi mà cố vào /login => tự redirect về đúng dashboard theo role
 */
const GuestOnly = ({ children }) => {
  const { isLoggedIn, user } = useAuth();
  if (isLoggedIn && user) {
    return <Navigate to={getHomeByRole(user)} replace />;
  }
  return children;
};

function AppRoutes() {
  const { pathname } = useLocation();

  const isAdminCore = pathname.startsWith("/admin");
  const isOwner = pathname.startsWith("/owner");
  const isBranch = pathname.startsWith("/branch");
  const isStaff = pathname.startsWith("/staff");

  const isKiosk = pathname.startsWith("/kiosk");
  const isCartWeb = pathname.startsWith("/gio-hang"); // chỉ web thường

  // ================== LOGIN PAGE ==================
  if (pathname === "/login") {
    return (
      <Routes>
        <Route
          path="/login"
          element={
            <GuestOnly>
              <AuthLoginPage />
            </GuestOnly>
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  // ================== KIOSK ZONE (KHÔNG dùng Layout client) ==================
  if (isKiosk) {
    return (
      <Routes>
        <Route path="/kiosk" element={<KioskLayout />}>
          <Route index element={<KioskMenuPage />} />
          <Route path="thuc-don" element={<KioskMenuPage />} />
          <Route path="gio-hang" element={<KioskCartPage />} />
          <Route path="payment-result" element={<PaymentResultPage />} />
          <Route path="tim-kiem" element={<SearchPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    );
  }

  // ========== ADMIN CORE ZONE ==========
  if (isAdminCore) {
    return (
      <RequireLogin allowedRoles={["ADMIN", "OWNER"]}>
        <Routes>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/blogs" element={<AdminBlogsPage />} />

          <Route path="/admin/contacts" element={<AdminContactsPage />} />
          <Route path="/admin/contacts/:id" element={<AdminContactDetailPage />} />

          <Route path="/admin/accounts" element={<AdminAccountsPage />} />
          <Route path="/admin/accounts/create" element={<AdminAccountCreatePage />} />
          <Route path="/admin/accounts/:id/edit" element={<AdminAccountEditPage />} />

          <Route path="/admin/orders" element={<AdminOrdersPage />} />

          <Route path="/admin/menu" element={<AdminMenusPage />} />
          <Route path="/admin/menu/create" element={<AdminMenuCreatePage />} />
          <Route path="/admin/menu/:id/edit" element={<AdminMenuEditPage />} />

          <Route path="/admin/categories" element={<AdminCategoriesPage />} />
          <Route path="/admin/categories/create" element={<AdminCategoryCreatePage />} />
          <Route path="/admin/categories/:id/edit" element={<AdminCategoryEditPage />} />

          <Route path="/admin/coupons" element={<AdminCouponsPage />} />
          <Route path="/admin/coupons/create" element={<AdminCouponCreatePage />} />
          <Route path="/admin/coupons/:id/edit" element={<AdminCouponEditPage />} />

          <Route path="/admin/combos" element={<AdminCombosPage />} />
          <Route path="/admin/combos/create" element={<AdminComboCreatePage />} />
          <Route path="/admin/combos/:id/edit" element={<AdminComboEditPage />} />

          <Route path="/admin/reservations" element={<AdminReservationsPage />} />
          <Route path="/admin/reservations/:id" element={<AdminReservationDetailPage />} />

          <Route path="/admin/shifts/week" element={<AdminShiftWeekPage />} />
          <Route path="/admin/payroll/month" element={<AdminPayrollMonthPage />} />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </RequireLogin>
    );
  }

  // ================== OWNER ZONE ==================
  if (isOwner) {
    return (
      <RequireLogin allowedRoles={["OWNER"]}>
        <Routes>
          <Route path="/owner" element={<OwnerDashboardPage />} />
          <Route path="/owner/stores" element={<OwnerStoresPage />} />
          <Route path="/owner/reports/summary" element={<OwnerSummaryReportsPage />} />
          <Route path="/owner/payments" element={<OwnerPaymentsPage />} />

          <Route path="/owner/shifts/week" element={<OwnerShiftWeekPage />} />
          <Route path="/owner/payroll/month" element={<OwnerPayrollMonthPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </RequireLogin>
    );
  }

  // ================== BRANCH ZONE ==================
  if (isBranch) {
    return (
      <RequireLogin allowedRoles={["BRANCH", "OWNER", "ADMIN"]}>
        <Routes>
          <Route path="/branch" element={<BranchDashboardPage />} />
          <Route path="/branch/menu" element={<BranchMenuPage />} />
          <Route path="/branch/promotions" element={<BranchPromotionsPage />} />
          <Route path="/branch/feedback" element={<BranchFeedbackPage />} />
          <Route path="/branch/reservations" element={<BranchReservationsPage />} />
          <Route path="/branch/reports" element={<BranchReportsPage />} />

          <Route path="/branch/shifts/register" element={<BranchShiftRegisterPage />} />
          <Route path="/branch/shifts/my-week" element={<BranchShiftMyWeekPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </RequireLogin>
    );
  }

  // ================== STAFF ZONE ==================
  if (isStaff) {
    return (
      <RequireLogin allowedRoles={["STAFF", "BRANCH", "OWNER", "ADMIN"]}>
        <Routes>
          <Route path="/staff" element={<StaffDashboardPage />} />
          <Route path="/staff/order-for-customer" element={<StaffOrderForCustomerPage />} />
          <Route path="/staff/out-of-stock" element={<StaffOutOfStockPage />} />
          <Route path="/staff/upcoming-reservations" element={<StaffUpcomingReservationsPage />} />
          <Route path="/staff/table-orders" element={<StaffTableOrdersPage />} />

          <Route path="/staff/shifts/register" element={<StaffShiftRegisterPage />} />
          <Route path="/staff/shifts/my-week" element={<StaffShiftMyWeekPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </RequireLogin>
    );
  }

  // ================== CART WEB ZONE (nếu bạn muốn web giỏ hàng không dùng Layout) ==================
  if (isCartWeb) {
    return (
      <Routes>
        <Route path="/gio-hang" element={<CartPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    );
  }

  // ================== CLIENT ZONE (có Layout: Header + Footer) ==================
  return (
    <Layout>
      <Routes>
        {/* Web thường: menu lite */}
        <Route path="/" element={<HomePage />} />
        <Route path="/trang-chu" element={<HomePage />} />
        <Route path="/thuc-don" element={<MenuPageLite />} />
        <Route path="/gioi-thieu" element={<AboutPage />} />
        <Route path="/blog" element={<BlogListPage />} />
        <Route path="/blog/:slug" element={<BlogDetailPage />} />
        <Route path="/lien-he" element={<ContactPage />} />
        <Route path="/dat-ban" element={<BookingPage />} />

        <Route path="/payment-result" element={<PaymentResultPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <AppRoutes />
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
