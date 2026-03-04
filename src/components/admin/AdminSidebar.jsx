// src/components/admin/AdminSidebar.jsx
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

const ADMIN_MENU = [
  {
    section: "Tổng quan",
    items: [{ label: "Dashboard", to: "/admin", key: "dashboard" }],
  },
  {
    section: "Vận hành",
    items: [
      { label: "Quản lý thực đơn", to: "/admin/menu", key: "menu" },
      { label: "Danh mục món ăn", to: "/admin/categories", key: "categories" },
      { label: "Quản lý đơn hàng", to: "/admin/orders", key: "orders" },
      { label: "Mã giảm giá", to: "/admin/coupons", key: "coupons" },
      { label: "Combo món ăn", to: "/admin/combos", key: "combos" },
      { label: "Đặt bàn", to: "/admin/reservations", key: "reservations" },
    ],
  },
  {
    section: "Nhân sự",
    items: [
      { label: "Lịch ca theo tuần", to: "/admin/shifts/week", key: "shift_week" },
      { label: "Tính lương theo tháng", to: "/admin/payroll/month", key: "payroll_month" },
    ],
  },
  {
    section: "Nội dung & khách hàng",
    items: [{ label: "Liên hệ", to: "/admin/contacts", key: "contacts" }],
  },
  {
    section: "Tài khoản",
    items: [{ label: "Quản lý tài khoản", to: "/admin/accounts", key: "accounts" }],
  },
];

const AdminSidebar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const displayName = user?.full_name || user?.name || user?.username || "Admin";

  return (
    <aside className="admin-sidebar">
      {/* HEADER */}
      <div className="admin-sidebar-header">
        <div className="admin-logo-circle">F</div>
        <div className="admin-logo-text">
          <span className="admin-logo-title">Fast Food</span>
          <span className="admin-logo-sub">Admin panel</span>
        </div>
      </div>

      {/* MENU */}
      <nav className="admin-sidebar-nav">
        {ADMIN_MENU.map((group) => (
          <div key={group.section} className="admin-sidebar-group">
            <p className="admin-sidebar-section">{group.section}</p>
            <ul>
              {group.items.map((item) => (
                <li key={item.key}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      "admin-sidebar-link" + (isActive ? " admin-sidebar-link-active" : "")
                    }
                    end={item.to === "/admin"}
                  >
                    <span className="admin-sidebar-bullet" />
                    <span className="admin-sidebar-label">{item.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* FOOTER */}
      <div className="admin-sidebar-footer">
        <span className="admin-footer-user">{displayName}</span>
        <span className="admin-footer-sep">|</span>
        <button type="button" className="admin-footer-logout" onClick={handleLogout}>
          Đăng xuất
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
