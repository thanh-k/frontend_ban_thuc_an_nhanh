// src/pages/admin/core/AdminBlogsPage.jsx
import React from "react";
import AdminLayout from "../../../../components/admin/AdminLayout";

const AdminBlogsPage = () => {
  return (
    <AdminLayout
      title="Quản lý blog"
    >
      <div className="admin-card">
        <div className="admin-card-header">
          <button className="btn-primary">+ Viết bài mới</button>
        </div>

        <table className="admin-table">
          <thead>
            <tr>
              <th>Tiêu đề</th>
              <th>Ngày đăng</th>
              <th>Trạng thái</th>
              <th style={{ textAlign: "right" }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>5 món không thể bỏ qua khi đến Fast Food</td>
              <td>01/12/2025</td>
              <td>Đã xuất bản</td>
              <td style={{ textAlign: "right" }}>
                <button className="btn-ghost">Sửa</button>
                <button className="btn-ghost">Ẩn</button>
              </td>
            </tr>
            <tr>
              <td>Bí quyết chọn combo tiết kiệm nhất</td>
              <td>29/11/2025</td>
              <td>Nháp</td>
              <td style={{ textAlign: "right" }}>
                <button className="btn-ghost">Sửa</button>
                <button className="btn-ghost">Xuất bản</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
};

export default AdminBlogsPage;
