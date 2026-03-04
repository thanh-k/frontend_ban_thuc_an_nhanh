import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../../../components/admin/AdminLayout";
import { apiClient } from "../../../../api/client";

const TYPE_LABELS = {
  general: "Chung",
  booking: "Đặt bàn",
  complaint: "Khiếu nại",
  partnership: "Hợp tác",
  feedback: "Góp ý",
};

const STATUS_LABELS = {
  new: "Chưa xử lý",
  open: "Đang xử lý",
  resolved: "Đã xử lý",
  closed: "Đã đóng",
  spam: "Spam",
};

const formatTime = (iso) => {
  if (!iso) return "-";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

const AdminContactsPage = () => {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* ===== FILTER STATE (GIỐNG 100% ACCOUNTS) ===== */
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortMode, setSortMode] = useState("createdDesc");

  /* ===== PAGINATION ===== */
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({
    last_page: 1,
    total: 0,
    per_page: 20,
  });

  /* ===== FETCH ===== */
  const fetchContacts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const res = await apiClient.get("/contact-messages", {
        params: {
          page,
          per_page: meta.per_page,
          keyword: searchTerm.trim() || undefined,
          type: typeFilter || undefined,
          status: statusFilter || undefined,
        },
      });

      let list = res.data?.data || [];
      list = Array.isArray(list) ? list : [];

      /* SORT FRONTEND – Y CHANG ACCOUNTS */
      const byId = (a, b) => (a.id || 0) - (b.id || 0);
      const byCreated = (a, b) =>
        new Date(a.created_at || 0) - new Date(b.created_at || 0);

      if (sortMode === "idAsc") list = [...list].sort(byId);
      else if (sortMode === "idDesc") list = [...list].sort((a, b) => byId(b, a));
      else if (sortMode === "createdAsc") list = [...list].sort(byCreated);
      else list = [...list].sort((a, b) => byCreated(b, a));

      setItems(list);

      setMeta({
        last_page: res.data?.last_page || 1,
        total: res.data?.total || 0,
        per_page: res.data?.per_page || 20,
      });
    } catch (err) {
      console.error(err);
      setError("Không tải được danh sách liên hệ.");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [page, meta.per_page, searchTerm, typeFilter, statusFilter, sortMode]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  /* ===== ACTIONS ===== */
  const handleReset = () => {
    setSearchTerm("");
    setTypeFilter("");
    setStatusFilter("");
    setSortMode("createdDesc");
    setPage(1);
  };

  const handleView = (row) => {
    navigate(`/admin/contacts/${row.id}`);
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Xóa liên hệ của "${row.name}"? (soft delete)`)) return;
    try {
      await apiClient.delete(`/contact-messages/${row.id}`);
      fetchContacts();
    } catch (err) {
      alert("Không thể xóa liên hệ.");
    }
  };

  return (
    <AdminLayout title="Quản lý liên hệ">
      {/* ================= TOOLBAR (GIỐNG ACCOUNTS) ================= */}
      <div className="admin-toolbar">
        <div className="admin-toolbar-left">
          {/* để trống – giống Accounts */}
        </div>

        <div className="admin-toolbar-right">
          <input
            type="text"
            className="admin-input"
            placeholder="Tìm theo tên/phone/email/subject/nội dung..."
            value={searchTerm}
            onChange={(e) => {
              setPage(1);
              setSearchTerm(e.target.value);
            }}
          />

          <select
            className="admin-select"
            value={typeFilter}
            onChange={(e) => {
              setPage(1);
              setTypeFilter(e.target.value);
            }}
          >
            <option value="">Tất cả loại</option>
            <option value="general">Chung</option>
            <option value="booking">Đặt bàn</option>
            <option value="complaint">Khiếu nại</option>
            <option value="partnership">Hợp tác</option>
            <option value="feedback">Góp ý</option>
          </select>

          <select
            className="admin-select"
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="new">Chưa xử lý</option>
            <option value="open">Đang xử lý</option>
            <option value="resolved">Đã xử lý</option>
            <option value="closed">Đã đóng</option>
            <option value="spam">Spam</option>
          </select>

          <select
            className="admin-select"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value)}
          >
            <option value="createdDesc">Sắp xếp: Mới nhất</option>
            <option value="createdAsc">Sắp xếp: Cũ nhất</option>
            <option value="idDesc">Sắp xếp: ID giảm dần</option>
            <option value="idAsc">Sắp xếp: ID tăng dần</option>
          </select>

          {/* ✅ RESET – ĐỒNG NHẤT ACCOUNTS */}
          <button className="btn-ghost" onClick={handleReset} disabled={loading}>
            Reset
          </button>

          <div style={{ marginLeft: 10 }}>
            Tổng: <strong>{meta.total}</strong>
          </div>
        </div>
      </div>

      {/* ================= TABLE ================= */}
      <div className="admin-card">
        {loading && <p>Đang tải danh sách liên hệ...</p>}
        {error && !loading && <p style={{ color: "#ffb3b6" }}>{error}</p>}

        {!loading && !error && items.length === 0 && (
          <p>Không tìm thấy liên hệ phù hợp.</p>
        )}

        {!loading && !error && items.length > 0 && (
          <>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Thời gian</th>
                  <th>Khách hàng</th>
                  <th>Email</th>
                  <th>Nội dung</th>
                  <th>Loại</th>
                  <th>Trạng thái</th>
                  <th style={{ textAlign: "right" }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {items.map((c, index) => (
                  <tr key={c.id} style={!c.read_at ? { fontWeight: 700 } : null}>
                    <td>{index + 1}</td>
                    <td>{formatTime(c.created_at)}</td>
                    <td>
                      <div>{c.name}</div>
                      {c.phone && (
                        <small style={{ opacity: 0.7 }}>{c.phone}</small>
                      )}
                    </td>
                    <td>{c.email || "-"}</td>
                    <td>
                      <strong>{c.subject || "(Không tiêu đề)"}</strong>
                      <div style={{ opacity: 0.8 }}>
                        {(c.message || "").slice(0, 60)}
                        {(c.message || "").length > 60 && "…"}
                      </div>
                    </td>
                    <td>{TYPE_LABELS[c.type] || c.type}</td>
                    <td>{STATUS_LABELS[c.status] || c.status}</td>
                    <td style={{ textAlign: "right" }}>
                      <button
                        className="btn-ghost"
                        style={{ marginRight: 8 }}
                        onClick={() => handleView(c)}
                      >
                        Xem
                      </button>
                      <button
                        className="btn-ghost btn-ghost-danger"
                        onClick={() => handleDelete(c)}
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 12,
              }}
            >
              <div>
                Trang <strong>{page}</strong> /{" "}
                <strong>{meta.last_page}</strong>
              </div>
              <div>
                <button
                  className="btn-ghost"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Trước
                </button>
                <button
                  className="btn-ghost"
                  style={{ marginLeft: 8 }}
                  disabled={page >= meta.last_page}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Sau
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminContactsPage;
