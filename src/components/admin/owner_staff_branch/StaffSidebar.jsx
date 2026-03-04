// src/components/admin/owner_staff_branch/StaffSidebar.jsx
import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const StaffSidebar = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const isActive = (path) => {
    if (path === "/staff" && pathname === "/staff") return true;
    if (path !== "/staff" && pathname.startsWith(path)) return true;
    return false;
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const displayName = user?.full_name || user?.name || user?.username || "Nhân viên";

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-title">Nhân viên</div>

      <div>
        <div className="admin-nav-section-label">Tổng quan</div>
        <ul className="admin-nav-list">
          <li>
            <Link
              to="/staff"
              className={"admin-nav-link" + (isActive("/staff") ? " active" : "")}
            >
              <span>Màn hình nhân viên</span>
            </Link>
          </li>
        </ul>
      </div>

      <div>
        <div className="admin-nav-section-label">Thực đơn &amp; gọi món</div>
        <ul className="admin-nav-list">
          <li>
            <Link
              to="/staff/order-for-customer"
              className={
                "admin-nav-link" +
                (isActive("/staff/order-for-customer") ? " active" : "")
              }
            >
              <span>Đặt món giúp khách</span>
            </Link>
          </li>

          <li>
            <Link
              to="/staff/out-of-stock"
              className={"admin-nav-link" + (isActive("/staff/out-of-stock") ? " active" : "")}
            >
              <span>Tạm thời hết món</span>
            </Link>
          </li>

          <li>
            <Link
              to="/staff/table-orders"
              className={"admin-nav-link" + (isActive("/staff/table-orders") ? " active" : "")}
            >
              <span>Đơn món tại bàn</span>
            </Link>
          </li>
        </ul>
      </div>

      <div>
        <div className="admin-nav-section-label">Đặt bàn</div>
        <ul className="admin-nav-list">
          <li>
            <Link
              to="/staff/upcoming-reservations"
              className={
                "admin-nav-link" +
                (isActive("/staff/upcoming-reservations") ? " active" : "")
              }
            >
              <span>Phiếu đặt bàn sắp tới</span>
            </Link>
          </li>
        </ul>
      </div>

      <div>
        <div className="admin-nav-section-label">Ca làm</div>
        <ul className="admin-nav-list">
          <li>
            <Link
              to="/staff/shifts/register"
              className={
                "admin-nav-link" + (isActive("/staff/shifts/register") ? " active" : "")
              }
            >
              <span>Đăng ký ca tuần sau</span>
            </Link>
          </li>
          <li>
            <Link
              to="/staff/shifts/my-week"
              className={"admin-nav-link" + (isActive("/staff/shifts/my-week") ? " active" : "")}
            >
              <span>Lịch ca của tôi</span>
            </Link>
          </li>
        </ul>
      </div>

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

export default StaffSidebar;
