import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../../../components/admin/AdminLayout";
import { apiClient } from "../../../../api/client";

const STATUS_LABELS = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  completed: "Hoàn tất",
  cancelled: "Đã huỷ",
  no_show: "Không đến",
};

const formatTime = (isoOrDate, timeStr) => {
  // reservations: reserve_date (Y-m-d) + reserve_time (H:i:s or H:i)
  if (!isoOrDate) return "-";
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return `${isoOrDate} ${timeStr || ""}`.trim();

  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${timeStr || ""}`.trim();
};

const AdminReservationsPage = () => {
  const navigate = useNavigate();

  const [branches, setBranches] = useState([]);
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ total: 0, per_page: 20, current_page: 1, last_page: 1 });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // filters (giống Accounts)
  const [keyword, setKeyword] = useState("");
  const [branchId, setBranchId] = useState("");
  const [status, setStatus] = useState("");
  const [date, setDate] = useState(""); // YYYY-MM-DD
  const [sortMode, setSortMode] = useState("newest"); // newest|oldest|timeAsc|timeDesc
  const [page, setPage] = useState(1);

  const buildParams = () => {
    const p = {
      per_page: meta.per_page || 20,
      page,
    };
    if (keyword.trim()) p.keyword = keyword.trim();
    if (branchId) p.branch_id = branchId;
    if (status) p.status = status;
    if (date) p.date = date;
    return p;
  };

  const fetchBranches = async () => {
    try {
      const res = await apiClient.get("/branches");
      const list = res.data?.data || res.data || [];
      setBranches(Array.isArray(list) ? list : []);
    } catch (e) {
      // không chặn UX nếu fail
      console.warn("Load branches failed", e);
    }
  };

  const fetchReservations = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiClient.get("/admin/reservations", { params: buildParams() });

      // Laravel paginate thường trả: { data:[], meta/links... } hoặc { data, current_page,... }
      const data = res.data?.data ?? [];
      const current_page = res.data?.current_page ?? res.data?.meta?.current_page ?? 1;
      const per_page = res.data?.per_page ?? res.data?.meta?.per_page ?? 20;
      const total = res.data?.total ?? res.data?.meta?.total ?? 0;
      const last_page = res.data?.last_page ?? res.data?.meta?.last_page ?? 1;

      setRows(Array.isArray(data) ? data : []);
      setMeta({ total, per_page, current_page, last_page });
    } catch (e) {
      console.error(e);
      setError("Không tải được danh sách đặt bàn. Vui lòng thử lại.");
      setRows([]);
      setMeta({ total: 0, per_page: 20, current_page: 1, last_page: 1 });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  useEffect(() => {
    fetchReservations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, branchId, status, date, sortMode]);

  // sort client-side (backend đang orderByDesc id, ta vẫn có sort UI cho giống Accounts)
  const sortedRows = useMemo(() => {
    const list = [...rows];

    if (sortMode === "oldest") {
      return list.sort((a, b) => (a.id || 0) - (b.id || 0));
    }

    if (sortMode === "timeAsc" || sortMode === "timeDesc") {
      const dir = sortMode === "timeAsc" ? 1 : -1;
      return list.sort((a, b) => {
        const aKey = `${a.reserve_date || ""} ${a.reserve_time || ""}`.trim();
        const bKey = `${b.reserve_date || ""} ${b.reserve_time || ""}`.trim();
        return aKey.localeCompare(bKey) * dir;
      });
    }

    // newest
    return list.sort((a, b) => (b.id || 0) - (a.id || 0));
  }, [rows, sortMode]);

  const onSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchReservations();
  };

  const resetFilters = () => {
    setKeyword("");
    setBranchId("");
    setStatus("");
    setDate("");
    setSortMode("newest");
    setPage(1);
  };

  const goDetail = (id) => navigate(`/admin/reservations/${id}`);

  const renderStatusBadge = (s) => {
    const text = STATUS_LABELS[s] || s || "-";
    // dùng class có sẵn, không tạo mới để khỏi lệch style
    if (s === "confirmed") return <span className="admin-badge admin-badge-success">{text}</span>;
    if (s === "completed") return <span className="admin-badge admin-badge-success">{text}</span>;
    if (s === "cancelled" || s === "no_show") return <span className="admin-badge admin-badge-muted">{text}</span>;
    return <span className="admin-badge admin-badge-warning">{text}</span>; // pending
  };

  const branchNameOf = (r) => r?.branch?.name || r?.branch_name || "-";
  const tableNoOf = (r) => r?.table?.table_no || r?.table_no || (r?.table_id ? `#${r.table_id}` : "-");

  return (
    <AdminLayout title="Quản lý đặt bàn">
      {/* Toolbar (giống Accounts) */}
      <form className="admin-toolbar" onSubmit={onSearchSubmit}>
        <div className="admin-toolbar-left">
          <div style={{ fontWeight: 700, opacity: 0.8 }}>Tổng: {meta.total || 0}</div>
        </div>

        <div className="admin-toolbar-right">
          <input
            type="text"
            className="admin-input"
            placeholder="Tìm theo tên/phone/email/ghi chú..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />

          <select className="admin-select" value={branchId} onChange={(e) => setBranchId(e.target.value)}>
            <option value="">Tất cả chi nhánh</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <select className="admin-select" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Tất cả trạng thái</option>
            <option value="pending">Chờ xác nhận</option>
            <option value="confirmed">Đã xác nhận</option>
            <option value="completed">Hoàn tất</option>
            <option value="cancelled">Đã huỷ</option>
            <option value="no_show">Không đến</option>
          </select>

          <input
            type="date"
            className="admin-input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={{ minWidth: 170 }}
          />

          <select className="admin-select" value={sortMode} onChange={(e) => setSortMode(e.target.value)}>
            <option value="newest">Sắp xếp: Mới nhất</option>
            <option value="oldest">Cũ nhất</option>
            <option value="timeAsc">Giờ đặt: tăng dần</option>
            <option value="timeDesc">Giờ đặt: giảm dần</option>
          </select>

          <button type="submit" className="btn-primary-admin">
            Lọc
          </button>

          <button type="button" className="btn-outline" onClick={resetFilters}>
            Reset
          </button>
        </div>
      </form>

      {/* Table */}
      <div className="admin-card">
        {loading && <p>Đang tải danh sách đặt bàn...</p>}

        {error && !loading && <p style={{ color: "crimson", marginTop: 12 }}>{error}</p>}

        {!loading && !error && sortedRows.length === 0 && <p style={{ marginTop: 12 }}>Chưa có lịch đặt bàn.</p>}

        {!loading && !error && sortedRows.length > 0 && (
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Khách hàng</th>
                <th>Liên hệ</th>
                <th>Chi nhánh</th>
                <th>Bàn</th>
                <th>Thời gian</th>
                <th>Số khách</th>
                <th>Trạng thái</th>
                <th style={{ textAlign: "right" }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {sortedRows.map((r, idx) => (
                <tr key={r.id} style={{ cursor: "pointer" }} onClick={() => goDetail(r.id)}>
                  <td>{idx + 1}</td>
                  <td style={{ fontWeight: 700 }}>{r.customer_name || r.name || "-"}</td>
                  <td>
                    <div>{r.phone || "-"}</div>
                    <div style={{ opacity: 0.7 }}>{r.email || "-"}</div>
                  </td>
                  <td>{branchNameOf(r)}</td>
                  <td>{tableNoOf(r)}</td>
                  <td>{formatTime(r.reserve_date, r.reserve_time)}</td>
                  <td>{r.guest_count ?? r.guests ?? "-"}</td>
                  <td>{renderStatusBadge(r.status)}</td>
                  <td style={{ textAlign: "right" }} onClick={(e) => e.stopPropagation()}>
                    <button className="btn-ghost" onClick={() => goDetail(r.id)}>
                      Chi tiết
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {!loading && !error && meta.last_page > 1 && (
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, alignItems: "center" }}>
            <div style={{ opacity: 0.75 }}>
              Trang {meta.current_page} / {meta.last_page}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                className="btn-outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                ← Trước
              </button>
              <button
                className="btn-outline"
                disabled={page >= meta.last_page}
                onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
              >
                Sau →
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminReservationsPage;
