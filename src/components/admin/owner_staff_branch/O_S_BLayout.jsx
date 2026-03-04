import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AdminSidebar from "./OwnerSidebar";
import BranchSidebar from "./BranchSidebar";
import StaffSidebar from "./StaffSidebar";

const AdminLayout = ({ title, subtitle, children, rightSlot }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  let SidebarComponent = AdminSidebar;
  let roleLabel = "Chủ hệ thống";

  if (pathname.startsWith("/branch")) {
    SidebarComponent = BranchSidebar;
    roleLabel = "Quản lý chi nhánh";
  } else if (pathname.startsWith("/staff")) {
    SidebarComponent = StaffSidebar;
    roleLabel = "Nhân viên";
  }

  const handleLogout = () => {
    // Xoá token & user trong localStorage (tuỳ bạn đang lưu key nào)
    localStorage.removeItem("ff_token");
    localStorage.removeItem("ff_user");
    // nếu trước đó bạn có dùng "token"/"user" thì có thể xoá luôn:
    // localStorage.removeItem("token");
    // localStorage.removeItem("user");

    // Điều hướng về trang login
    navigate("/login");
  };

  return (
    <div className="admin-wrapper">
      {/* HEADER ADMIN */}
      <header className="admin-header">
        <div className="container admin-header-inner">
          <div className="admin-header-left">
            <div className="admin-header-logo">
              <span className="dot" /> FAST FOOD ADMIN
            </div>
            <div className="admin-header-tagline">
              {roleLabel} • Bảng quản trị hệ thống fast food
            </div>
          </div>

         
        </div>
      </header>

      {/* MAIN ADMIN CONTENT */}
      <section className="page-section page-admin">
        <div className="container">
          <div className="admin-shell">
            <SidebarComponent />

            <div className="admin-main">
              <div className="admin-main-header">
                <div className="admin-main-title-wrap">
                  <h1>{title}</h1>
                  {subtitle && <p>{subtitle}</p>}
                </div>

                <div className="admin-main-tools">
                  {rightSlot}
                </div>
              </div>

              {children}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdminLayout;
