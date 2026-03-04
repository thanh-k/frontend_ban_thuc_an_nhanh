// src/components/admin/AdminHeader.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

const AdminHeader = () => {
  return (
    <header className="admin-header">
      <div className="container admin-header-inner">
        <div className="admin-header-left">
          <div className="admin-header-logo">
            <span className="dot" /> FAST FOOD
          </div>
        </div>
        <div className="admin-header-right">          
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
