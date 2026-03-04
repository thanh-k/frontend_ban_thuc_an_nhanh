// src/pages/admin/core/AdminAccountsPage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../../../components/admin/AdminLayout";
import { apiClient } from "../../../../api/client";

const ROLE_LABELS = {
  OWNER: "Owner",
  ADMIN: "Admin",
  BRANCH: "Quản lý chi nhánh",
  STAFF: "Nhân viên",
};

// Backend trả status: 'active' | 'locked' (hoặc khác). Mặc định coi là active nếu thiếu.
const getStatus = (u) => String(u?.status || "active").toLowerCase();
const isActiveStatus = (u) => getStatus(u) === "active";

const AdminAccountsPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState(""); // "", OWNER, ADMIN, BRANCH, STAFF
  const [statusFilter, setStatusFilter] = useState(""); // "", active, locked
  const [sortMode, setSortMode] = useState("idDesc"); // idDesc | nameAsc | role

  const navigate = useNavigate();

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await apiClient.get("/users");
      const items = res.data?.data || res.data || [];
      setUsers(Array.isArray(items) ? items : []);
    } catch (err) {
      console.error("Lỗi load /users:", err);
      setError("Không tải được danh sách tài khoản. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // ========== LỌC + TÌM KIẾM ==========
  const normalizedSearch = searchTerm.trim().toLowerCase();

  let filtered = users.filter((u) => {
    // lọc role
    if (roleFilter && String(u.role) !== roleFilter) return false;

    // lọc trạng thái theo backend: status
    const isActive = isActiveStatus(u);
    if (statusFilter === "active" && !isActive) return false;
    if (statusFilter === "locked" && isActive) return false;

    // search
    if (!normalizedSearch) return true;

    const idStr = String(u.id || "");
    const username = (u.username || "").toLowerCase();
    const fullName = (u.full_name || "").toLowerCase();
    const branch = (u.branch_name || u.branch || "").toLowerCase();

    return (
      idStr.includes(normalizedSearch) ||
      username.includes(normalizedSearch) ||
      fullName.includes(normalizedSearch) ||
      branch.includes(normalizedSearch)
    );
  });

  // ========== SẮP XẾP ==========
  if (sortMode === "nameAsc") {
    filtered = [...filtered].sort((a, b) =>
      (a.full_name || "").localeCompare(b.full_name || "", "vi", {
        sensitivity: "base",
      })
    );
  } else if (sortMode === "role") {
    filtered = [...filtered].sort((a, b) =>
      (a.role || "").localeCompare(b.role || "", "en", { sensitivity: "base" })
    );
  } else {
    // mặc định: ID giảm dần
    filtered = [...filtered].sort((a, b) => (b.id || 0) - (a.id || 0));
  }

  // ========== ACTIONS ==========
  const handleToggleActive = async (user) => {
    const activeNow = isActiveStatus(user);
    const nextStatus = activeNow ? "locked" : "active";

    const confirmText = activeNow
      ? `Khóa tài khoản "${user.username}"? Người dùng sẽ không đăng nhập được nữa.`
      : `Mở khóa tài khoản "${user.username}"?`;

    if (!window.confirm(confirmText)) return;

    try {
      // Backend update nhận field: status
      await apiClient.put(`/users/${user.id}`, { status: nextStatus });

      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u))
      );
    } catch (err) {
      console.error("Lỗi cập nhật status user:", err);
      alert("Không thể cập nhật trạng thái tài khoản. Vui lòng thử lại.");
    }
  };

  const handleDelete = async (user) => {
    if (
      !window.confirm(
        `Xóa hẳn tài khoản "${user.username}" khỏi hệ thống?\nHành động này không thể hoàn tác.`
      )
    )
      return;

    try {
      await apiClient.delete(`/users/${user.id}`);
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
    } catch (err) {
      console.error("Lỗi xóa user:", err);
      alert("Không thể xóa tài khoản. Vui lòng thử lại.");
    }
  };

  const handleCreate = () => {
    navigate("/admin/accounts/create");
  };

  const handleEdit = (user) => {
    navigate(`/admin/accounts/${user.id}/edit`);
  };

  const renderStatusBadge = (u) => {
    const active = isActiveStatus(u);
    return active ? (
      <span className="admin-badge admin-badge-success">Hoạt động</span>
    ) : (
      <span className="admin-badge admin-badge-muted">Đã khóa</span>
    );
  };

  const renderRoleLabel = (u) => ROLE_LABELS[u.role] || u.role || "-";

  return (
    <AdminLayout title="Quản lý tài khoản">
      {/* Toolbar */}
      <div className="admin-toolbar">
        <div className="admin-toolbar-left">
          <button className="btn-primary-admin" onClick={handleCreate}>
            + Thêm tài khoản mới
          </button>
        </div>

        <div className="admin-toolbar-right">
          <input
            type="text"
            className="admin-input"
            placeholder="Tìm theo ID, username, họ tên, chi nhánh..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select
            className="admin-select"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="">Tất cả vai trò</option>
            <option value="OWNER">Owner</option>
            <option value="ADMIN">Admin</option>
            <option value="BRANCH">Quản lý chi nhánh</option>
            <option value="STAFF">Nhân viên</option>
          </select>

          <select
            className="admin-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="active">Hoạt động</option>
            <option value="locked">Đã khóa</option>
          </select>

          <select
            className="admin-select"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value)}
          >
            <option value="idDesc">Sắp xếp: ID giảm dần</option>
            <option value="nameAsc">Tên A → Z</option>
            <option value="role">Theo vai trò</option>
          </select>
        </div>
      </div>

      {/* Bảng tài khoản */}
      <div className="admin-card">
        {loading && <p>Đang tải danh sách tài khoản...</p>}

        {error && !loading && (
          <p style={{ color: "#ffb3b6", marginTop: 12 }}>{error}</p>
        )}

        {!loading && !error && filtered.length === 0 && (
          <p style={{ marginTop: 12 }}>Không tìm thấy tài khoản nào phù hợp.</p>
        )}

        {!loading && !error && filtered.length > 0 && (
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Tên đăng nhập</th>
                <th>Họ tên</th>
                <th>Vai trò</th>
                <th>Chi nhánh</th>
                <th>Trạng thái</th>
                <th style={{ textAlign: "right" }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u, index) => (
                <tr key={u.id}>
                  <td>{index + 1}</td>
                  <td>{u.username}</td>
                  <td>{u.full_name || "-"}</td>
                  <td>{renderRoleLabel(u)}</td>
                  <td>{u.branch_name || u.branch || "-"}</td>
                  <td>{renderStatusBadge(u)}</td>
                  <td style={{ textAlign: "right" }}>
                    <button
                      className="btn-ghost"
                      style={{ marginRight: 8 }}
                      onClick={() => handleEdit(u)}
                    >
                      Sửa
                    </button>

                    <button
                      className="btn-ghost"
                      style={{ marginRight: 8 }}
                      onClick={() => handleToggleActive(u)}
                    >
                      {isActiveStatus(u) ? "Khóa" : "Mở khóa"}
                    </button>

                    <button
                      className="btn-ghost btn-ghost-danger"
                      onClick={() => handleDelete(u)}
                    >
                      Xóa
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

export default AdminAccountsPage;
