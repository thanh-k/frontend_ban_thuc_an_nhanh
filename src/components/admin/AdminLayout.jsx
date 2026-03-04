// components/admin/AdminLayout.jsx
import React from "react";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

const AdminLayout = ({ title, subtitle, rightSlot, children }) => {
  return (
    <section className="admin-page">
      <div className="admin-shell">
        {/* SOCKET SIDEBAR ADMIN */}
        <AdminSidebar />

        {/* MAIN CONTENT */}
        <div className="admin-main">
          <AdminHeader />

          <header className="admin-page-header">
            <div>
              <h1>{title}</h1>
              {subtitle && <p className="admin-page-subtitle">{subtitle}</p>}
            </div>
            {rightSlot && <div className="admin-page-right">{rightSlot}</div>}
          </header>

          <div className="admin-page-body">{children}</div>
        </div>
      </div>
    </section>
  );
};

export default AdminLayout;
