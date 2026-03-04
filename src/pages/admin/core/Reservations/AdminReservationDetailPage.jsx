import React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AdminLayout from "../../../../components/admin/AdminLayout";
import { apiClient } from "../../../../api/client";

const STATUS_LABELS = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  completed: "Hoàn tất",
  cancelled: "Đã huỷ",
  no_show: "Không đến",
};

const formatDT = (val) => {
  if (!val) return "-";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return val;
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const formatReserve = (dateStr, timeStr) => {
  if (!dateStr) return "-";
  // dateStr dạng Y-m-d
  const [y, m, d] = String(dateStr).split("-");
  if (!y || !m || !d) return `${dateStr} ${timeStr || ""}`.trim();
  return `${d}/${m}/${y} ${timeStr || ""}`.trim();
};

const AdminReservationDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = React.useState(null);
  const [branches, setBranches] = React.useState([]);
  const [branchTables, setBranchTables] = React.useState([]);

  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  const fetchBranches = React.useCallback(async () => {
    try {
      const res = await apiClient.get("/branches");
      const list = res.data?.data || res.data || [];
      setBranches(Array.isArray(list) ? list : []);
    } catch (e) {
      console.warn("Load branches failed", e);
    }
  }, []);

  const fetchTables = React.useCallback(async (branchId) => {
    if (!branchId) {
      setBranchTables([]);
      return;
    }
    try {
      const res = await apiClient.get(`/branches/${branchId}/tables`);
      const list = res.data?.data || res.data || [];
      setBranchTables(Array.isArray(list) ? list : []);
    } catch (e) {
      console.warn("Load tables failed", e);
      setBranchTables([]);
    }
  }, []);

  const fetchDetail = React.useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    try {
      const res = await apiClient.get(`/admin/reservations/${id}`);
      const data = res.data?.data || res.data;

      setItem(data);

      // auto mark read
      if (data && !data.read_at) {
        try {
          await apiClient.post(`/admin/reservations/${id}/read`);
          setItem((prev) => (prev ? { ...prev, read_at: new Date().toISOString() } : prev));
        } catch (e) {
          console.warn("mark read failed", e);
        }
      }

      // load tables of current branch for assign table
      const branchId = data?.branch_id || data?.branch?.id;
      if (branchId) await fetchTables(branchId);
    } catch (e) {
      console.error(e);
      setError("Không tải được chi tiết đặt bàn.");
      setItem(null);
    } finally {
      setLoading(false);
    }
  }, [id, fetchTables]);

  React.useEffect(() => {
    fetchBranches();
  }, [fetchBranches]);

  React.useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const patch = async (payload) => {
    if (!id) return;
    setSaving(true);
    setError("");
    try {
      const res = await apiClient.patch(`/admin/reservations/${id}`, payload);
      const data = res.data?.data || res.data;
      setItem(data);

      // nếu đổi branch_id thì reload tables
      if (payload.branch_id) await fetchTables(payload.branch_id);
    } catch (e) {
      console.error(e);
      const msg = e?.response?.data?.message || "Cập nhật thất bại.";
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const deleteThis = async () => {
    if (!window.confirm("Xoá đặt bàn này? (soft delete)")) return;
    try {
      await apiClient.delete(`/admin/reservations/${id}`);
      navigate("/admin/reservations");
    } catch (e) {
      console.error(e);
      setError("Xoá thất bại.");
    }
  };

  const statusBadge = (s) => {
    const text = STATUS_LABELS[s] || s || "-";
    if (s === "confirmed" || s === "completed")
      return <span className="admin-badge admin-badge-success">{text}</span>;
    if (s === "cancelled" || s === "no_show")
      return <span className="admin-badge admin-badge-muted">{text}</span>;
    return <span className="admin-badge admin-badge-warning">{text}</span>;
  };

  const name = item?.customer_name || item?.name || "-";
  const phone = item?.phone || "-";
  const email = item?.email || "-";
  const guests = item?.guest_count ?? item?.guests ?? "-";

  const branchId = item?.branch_id || item?.branch?.id || "";
  const tableId = item?.table_id || item?.table?.id || "";

  return (
    <AdminLayout title="Chi tiết đặt bàn">
      {/* Top actions */}
      <div className="admin-card" style={{ marginBottom: 12 }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <Link className="btn-outline" to="/admin/reservations">
            ← Quay lại danh sách
          </Link>

          <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
            <button className="btn-outline" onClick={fetchDetail} disabled={loading}>
              Tải lại
            </button>
            <button className="btn-outline" onClick={deleteThis} disabled={saving || loading}>
              Xoá
            </button>
          </div>
        </div>

        {error && <div style={{ marginTop: 8, color: "crimson" }}>{error}</div>}
      </div>

      {/* Detail */}
      <div className="admin-card">
        {loading ? (
          <div>Đang tải...</div>
        ) : !item ? (
          <div style={{ opacity: 0.7 }}>Không có dữ liệu.</div>
        ) : (
          <>
            {/* Header info */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 800 }}>{name}</div>
                <div style={{ marginTop: 6 }}>
                  <strong>Phone:</strong> {phone}
                </div>
                <div>
                  <strong>Email:</strong> {email}
                </div>
                <div>
                  <strong>Thời gian đặt:</strong>{" "}
                  {formatReserve(item.reserve_date, item.reserve_time)}
                </div>
                <div>
                  <strong>Số khách:</strong> {guests}
                </div>
              </div>

              <div>
                <div>
                  <strong>Chi nhánh:</strong>{" "}
                  {item.branch?.name || item.branch_name || "-"}
                </div>
                <div>
                  <strong>Bàn:</strong> {item.table?.table_no ? `Bàn ${item.table.table_no}` : "-"}
                </div>
                <div>
                  <strong>Trạng thái:</strong> {statusBadge(item.status)}
                </div>
                <div>
                  <strong>Đã xem:</strong> {item.read_at ? formatDT(item.read_at) : "Chưa"}
                </div>
                <div style={{ opacity: 0.85 }}>
                  <strong>Tạo lúc:</strong> {formatDT(item.created_at)}
                </div>
              </div>
            </div>

            {/* Note */}
            <div style={{ marginTop: 14 }}>
              <div style={{ fontWeight: 800, fontSize: 16 }}>Ghi chú khách</div>
              <div style={{ marginTop: 8, whiteSpace: "pre-wrap", lineHeight: 1.6 }}>
                {item.note || "(Không có)"}
              </div>
            </div>

            {/* Actions */}
            <div style={{ marginTop: 16, display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
              {/* Status */}
              <select
                className="admin-select"
                value={item.status || "pending"}
                onChange={(e) => patch({ status: e.target.value })}
                disabled={saving}
                style={{ minWidth: 220 }}
              >
                <option value="pending">Chờ xác nhận</option>
                <option value="confirmed">Đã xác nhận</option>
                <option value="completed">Hoàn tất</option>
                <option value="cancelled">Đã huỷ</option>
                <option value="no_show">Không đến</option>
              </select>

              <button className="btn-primary-admin" disabled={saving} onClick={() => patch({ status: "confirmed" })}>
                Xác nhận
              </button>

              <button className="btn-outline" disabled={saving} onClick={() => patch({ status: "completed" })}>
                Hoàn tất
              </button>

              <button className="btn-outline" disabled={saving} onClick={() => patch({ status: "cancelled" })}>
                Huỷ
              </button>
            </div>

            {/* Assign branch/table (tùy bạn muốn khoá branch hay không, mình để chỉnh được cho linh hoạt) */}
            <div style={{ marginTop: 14 }}>
              <div style={{ fontWeight: 800, marginBottom: 6 }}>Gán chi nhánh / bàn</div>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <select
                  className="admin-select"
                  value={branchId}
                  disabled={saving}
                  onChange={async (e) => {
                    const nextBranch = e.target.value;
                    // update branch trước, rồi reload tables
                    await patch({ branch_id: nextBranch, table_id: null });
                  }}
                  style={{ minWidth: 260 }}
                >
                  <option value="">-- Chọn chi nhánh --</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>

                <select
                  className="admin-select"
                  value={tableId || ""}
                  disabled={saving || !branchId}
                  onChange={(e) => patch({ table_id: e.target.value || null })}
                  style={{ minWidth: 220 }}
                >
                  <option value="">-- Chọn bàn --</option>
                  {branchTables.map((t) => (
                    <option key={t.id} value={t.id}>
                      Bàn {t.table_no} ({t.seats} ghế){t.is_vip ? " - VIP" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginTop: 6, opacity: 0.75 }}>
                * Nếu bạn muốn “chỉ cho đổi bàn, không cho đổi chi nhánh”, mình khoá dropdown branch lại 1 dòng.
              </div>
            </div>

            {/* Admin note */}
            <div style={{ marginTop: 14 }}>
              <label style={{ display: "block", fontWeight: 700, marginBottom: 6 }}>
                Ghi chú nội bộ
              </label>
              <textarea
                className="admin-input"
                rows={5}
                value={item.admin_note || ""}
                onChange={(e) => setItem((prev) => ({ ...prev, admin_note: e.target.value }))}
                placeholder="Nội bộ: ghi chú xử lý, gọi xác nhận, v.v."
              />
              <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
                <button className="btn-primary-admin" disabled={saving} onClick={() => patch({ admin_note: item.admin_note || "" })}>
                  Lưu ghi chú
                </button>
                <button className="btn-outline" disabled={saving} onClick={() => setItem((prev) => ({ ...prev, admin_note: "" }))}>
                  Xoá nội dung ghi chú
                </button>
              </div>
            </div>

            {/* Debug */}
            <div style={{ marginTop: 14, opacity: 0.7, fontSize: 13 }}>
              <div>
                <strong>ID:</strong> {item.id} · <strong>IP:</strong> {item.ip || "-"}
              </div>
              <div>
                <strong>User Agent:</strong> {item.user_agent || "-"}
              </div>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminReservationDetailPage;
