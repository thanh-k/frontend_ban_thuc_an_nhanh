// src/components/admin/AdminMenuPreview.jsx
import React from "react";

const AdminMenuPreview = ({ items }) => {
  return (
    <div>
      <div className="admin-card-label">Xem trước menu (giống khách hàng)</div>

      {/* Grid riêng cho admin preview để không tràn layout */}
      <div className="admin-menu-preview-grid">
        {items.map((item) => (
          <div
            key={item.id}
            className="menu-item"
            style={item.dimmed ? { opacity: 0.5 } : {}}
          >
            <div className={`menu-thumb ${item.imageClass || ""}`}></div>
            <h3>{item.name}</h3>
            <p>{item.description}</p>
            <div className="menu-meta">
              <span className="price">{item.price}</span>
              <span className="tag">{item.statusLabel}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="admin-card-sub" style={{ marginTop: 8 }}>
        * Món hết hàng / tạm ngừng sẽ hiển thị mờ và có label tương ứng cho khách.
      </div>
    </div>
  );
};

export default AdminMenuPreview;
