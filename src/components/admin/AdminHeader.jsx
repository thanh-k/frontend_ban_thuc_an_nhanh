// components/admin/AdminHeader.jsx
import React from "react";
import { useAuth } from "./context/AuthContext";

const AdminHeader = () => {
  const { user } = useAuth();

  return (
    <div className="admin-header">
      
    </div>
  );
};

export default AdminHeader;
