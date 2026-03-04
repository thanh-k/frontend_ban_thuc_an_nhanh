// src/components/admin/owner_staff_branch/BranchSidebar.jsx
import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const BranchSidebar = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const isActive = (path) => {
    if (path === "/branch" && pathname === "/branch") return true;
    if (path !== "/branch" && pathname.startsWith(path)) return true;
    return false;
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const displayName =
    user?.full_name || user?.name || user?.username || "Quản lý chi nhánh";

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-title">Quản lý chi nhánh</div>

      <div>
        <div className="admin-nav-section-label">Tổng quan</div>
        <ul className="admin-nav-list">
          <li>
            <Link
              to="/branch"
              className={"admin-nav-link" + (isActive("/branch") ? " active" : "")}
            >
              <span>Bảng điều khiển chi nhánh</span>
            </Link>
          </li>
        </ul>
      </div>

      <div>
        <div className="admin-nav-section-label">Thực đơn &amp; ưu đãi</div>
        <ul className="admin-nav-list">
          <li>
            <Link
              to="/branch/menu"
              className={"admin-nav-link" + (isActive("/branch/menu") ? " active" : "")}
            >
              <span>Thực đơn chi nhánh</span>
            </Link>
          </li>

          <li>
            <Link
              to="/branch/promotions"
              className={
                "admin-nav-link" + (isActive("/branch/promotions") ? " active" : "")
              }
            >
              <span>Ưu đãi</span>
            </Link>
          </li>
        </ul>
      </div>

      <div>
        <div className="admin-nav-section-label">Đặt bàn &amp; phản hồi</div>
        <ul className="admin-nav-list">
          <li>
            <Link
              to="/branch/reservations"
              className={
                "admin-nav-link" + (isActive("/branch/reservations") ? " active" : "")
              }
            >
              <span>Quản lý đặt bàn</span>
            </Link>
          </li>

          <li>
            <Link
              to="/branch/feedback"
              className={"admin-nav-link" + (isActive("/branch/feedback") ? " active" : "")}
            >
              <span>Phản hồi khách hàng</span>
            </Link>
          </li>
        </ul>
      </div>

      <div>
        <div className="admin-nav-section-label">Nhân sự</div>
        <ul className="admin-nav-list">
          <li>
            <Link
              to="/branch/shifts/register"
              className={
                "admin-nav-link" + (isActive("/branch/shifts/register") ? " active" : "")
              }
            >
              <span>Đăng ký ca tuần sau</span>
            </Link>
          </li>
          <li>
            <Link
              to="/branch/shifts/my-week"
              className={
                "admin-nav-link" + (isActive("/branch/shifts/my-week") ? " active" : "")
              }
            >
              <span>Lịch ca của tôi</span>
            </Link>
          </li>
        </ul>
      </div>

      <div>
        <div className="admin-nav-section-label">Báo cáo chi nhánh</div>
        <ul className="admin-nav-list">
          <li>
            <Link
              to="/branch/reports"
              className={"admin-nav-link" + (isActive("/branch/reports") ? " active" : "")}
            >
              <span>Báo cáo doanh thu &amp; đặt bàn</span>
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

export default BranchSidebar;
