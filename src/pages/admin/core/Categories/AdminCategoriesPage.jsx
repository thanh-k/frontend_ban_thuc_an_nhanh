// src/pages/admin/core/AdminCategoriesPage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../../../components/admin/AdminLayout";
import { apiClient } from "../../../../api/client";

const AdminCategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState(""); // "" | "active" | "hidden"
  const [sortMode, setSortMode] = useState("updatedDesc"); // tạm: ID giảm dần, hoặc sort tên

  const navigate = useNavigate();

  // lấy danh sách từ API
  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await apiClient.get("/categories");
      const items = res.data.data || res.data || [];
      setCategories(items);
    } catch (err) {
      console.error("Lỗi load /categories:", err);
      setError("Không tải được danh sách danh mục. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // lọc + search
  const normalizedSearch = searchTerm.trim().toLowerCase();
  let filtered = categories.filter((cat) => {
    if (statusFilter === "active" && Number(cat.is_active) !== 1) return false;
    if (statusFilter === "hidden" && Number(cat.is_active) !== 0) return false;

    if (!normalizedSearch) return true;

    const idStr = String(cat.id || "");
    const name = (cat.name || "").toLowerCase();

    return idStr.includes(normalizedSearch) || name.includes(normalizedSearch);
  });

  // sort
  if (sortMode === "nameAsc") {
    filtered = [...filtered].sort((a, b) =>
      (a.name || "").localeCompare(b.name || "", "vi", { sensitivity: "base" })
    );
  } else if (sortMode === "dishesDesc") {
    filtered = [...filtered].sort(
      (a, b) => (b.product_count || 0) - (a.product_count || 0)
    );
  } else {
    // default: ID giảm dần
    filtered = [...filtered].sort((a, b) => (b.id || 0) - (a.id || 0));
  }

  // đổi trạng thái
  const handleToggleActive = async (cat) => {
    const current = Number(cat.is_active) === 1;
    const newValue = current ? 0 : 1;

    const confirmText = current
      ? `Ẩn danh mục "${cat.name}"? Các món trong danh mục vẫn giữ nguyên.`
      : `Mở lại danh mục "${cat.name}"?`;

    if (!window.confirm(confirmText)) return;

    try {
      await apiClient.put(`/categories/${cat.id}`, {
        is_active: newValue,
      });

      setCategories((prev) =>
        prev.map((c) =>
          c.id === cat.id ? { ...c, is_active: newValue } : c
        )
      );
    } catch (err) {
      console.error("Lỗi đổi trạng thái danh mục:", err);
      alert("Không thể cập nhật trạng thái danh mục. Vui lòng thử lại.");
    }
  };

  // xoá (nếu muốn xoá cứng)
  const handleDelete = async (cat) => {
    if (
      !window.confirm(
        `Xoá hẳn danh mục "${cat.name}" khỏi hệ thống?\nHãy chắc chắn vì thao tác này không thể hoàn tác.`
      )
    )
      return;

    try {
      await apiClient.delete(`/categories/${cat.id}`);
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
    } catch (err) {
      console.error("Lỗi xoá danh mục:", err);
      alert("Không thể xoá danh mục. Vui lòng thử lại.");
    }
  };

  return (
    <AdminLayout title="Quản lý danh mục món ăn">
      {/* Toolbar */}
      <div className="admin-toolbar">
        <div className="admin-toolbar-left">
          <button
            className="btn-primary-admin"
            onClick={() => navigate("/admin/categories/create")}
          >
            + Thêm danh mục mới
          </button>
        </div>

        <div className="admin-toolbar-right">
          <input
            type="text"
            className="admin-input"
            placeholder="Tìm theo ID hoặc tên danh mục..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select
            className="admin-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="active">Đang sử dụng</option>
            <option value="hidden">Đang ẩn</option>
          </select>

          <select
            className="admin-select"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value)}
          >
            <option value="updatedDesc">Sắp xếp: Mặc định (ID giảm dần)</option>
            <option value="nameAsc">Tên A → Z</option>
            <option value="dishesDesc">Nhiều món nhất</option>
          </select>
        </div>
      </div>

      {/* Bảng danh mục */}
      <div className="admin-card">
        {loading && <p>Đang tải danh sách danh mục...</p>}

        {error && !loading && (
          <p style={{ color: "#ffb3b6", marginTop: 12 }}>{error}</p>
        )}

        {!loading && !error && filtered.length === 0 && (
          <p style={{ marginTop: 12 }}>Không tìm thấy danh mục nào phù hợp.</p>
        )}

        {!loading && !error && filtered.length > 0 && (
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: 40 }}>#</th>
                <th>Tên danh mục</th>
                <th style={{ textAlign: "center" }}>Số món</th>
                <th>Trạng thái</th>
                <th style={{ textAlign: "right" }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((cat, index) => (
                <tr key={cat.id}>
                  <td>{index + 1}</td>
                  <td>{cat.name}</td>
                  <td style={{ textAlign: "center" }}>
                    {cat.product_count != null ? cat.product_count : 0}
                  </td>
                  <td>
                    {Number(cat.is_active) === 1 ? (
                      <span className="admin-badge admin-badge-success">
                        Đang sử dụng
                      </span>
                    ) : (
                      <span className="admin-badge admin-badge-muted">
                        Đang ẩn
                      </span>
                    )}
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <button
                      className="btn-ghost"
                      style={{ marginRight: 8 }}
                      onClick={() =>
                        navigate(`/admin/categories/${cat.id}/edit`)
                      }
                    >
                      Sửa
                    </button>
                    <button
                      className="btn-ghost"
                      style={{ marginRight: 8 }}
                      onClick={() => handleToggleActive(cat)}
                    >
                      {Number(cat.is_active) === 1 ? "Ẩn" : "Mở"}
                    </button>
                    <button
                      className="btn-ghost btn-ghost-danger"
                      onClick={() => handleDelete(cat)}
                    >
                      Xoá
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminCategoriesPage;
