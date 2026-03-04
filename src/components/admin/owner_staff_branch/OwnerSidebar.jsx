// src/components/admin/owner_staff_branch/OwnerSidebar.jsx
import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const OwnerSidebar = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const isActive = (path) => {
    if (path === "/owner" && pathname === "/owner") return true;
    if (path !== "/owner" && pathname.startsWith(path)) return true;
    return false;
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const displayName = user?.full_name || user?.name || user?.username || "Chủ hệ thống";

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-title">Chủ hệ thống</div>

      <div>
        <div className="admin-nav-section-label">Tổng quan &amp; báo cáo</div>
        <ul className="admin-nav-list">
          <li>
            <Link
              to="/owner"
              className={"admin-nav-link" + (isActive("/owner") ? " active" : "")}
            >
              <span>Bảng điều khiển</span>
            </Link>
          </li>

          <li>
            <Link
              to="/owner/reports/summary"
              className={
                "admin-nav-link" + (isActive("/owner/reports/summary") ? " active" : "")
              }
            >
              <span>Báo cáo tổng hợp</span>
            </Link>
          </li>
        </ul>
      </div>

      <div>
        <div className="admin-nav-section-label">Cửa hàng &amp; nhân sự</div>
        <ul className="admin-nav-list">
          <li>
            <Link
              to="/owner/stores"
              className={"admin-nav-link" + (isActive("/owner/stores") ? " active" : "")}
            >
              <span>Cửa hàng &amp; Nhân sự</span>
            </Link>
          </li>
        </ul>
      </div>

      <div>
        <div className="admin-nav-section-label">Ca làm &amp; Lương</div>
        <ul className="admin-nav-list">
          <li>
            <Link
              to="/owner/shifts/week"
              className={"admin-nav-link" + (isActive("/owner/shifts/week") ? " active" : "")}
            >
              <span>Lịch ca theo tuần</span>
            </Link>
          </li>
          <li>
            <Link
              to="/owner/payroll/month"
              className={
                "admin-nav-link" + (isActive("/owner/payroll/month") ? " active" : "")
              }
            >
              <span>Tính lương theo tháng</span>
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

export default OwnerSidebar;
