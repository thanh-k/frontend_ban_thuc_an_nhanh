import React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AdminLayout from "../../../../components/admin/AdminLayout";
import { apiClient } from "../../../../api/client";

const statusLabel = (s) => {
  const map = {
    new: "Chưa xử lý",
    open: "Đang xử lý",
    resolved: "Đã xử lý",
    closed: "Đã đóng",
    spam: "Spam",
  };
  return map[s] || s || "-";
};

const typeLabel = (t) => {
  const map = {
    general: "Chung",
    booking: "Đặt bàn",
    complaint: "Khiếu nại",
    partnership: "Hợp tác",
    feedback: "Góp ý",
  };
  return map[t] || t || "-";
};

const formatTime = (iso) => {
  if (!iso) return "-";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

// ✅ style ép sáng (đập chết nền đen)
const lightPillSelectStyle = {
  background: "#fff",
  color: "#111",
  border: "1px solid rgba(255,138,0,0.35)",
  borderRadius: 999,
  height: 44,
  padding: "0 14px",
  minWidth: 220,
};

const lightTextareaStyle = {
  background: "#fff",
  color: "#111",
  border: "1px solid rgba(255,138,0,0.35)",
  borderRadius: 18,
};

const AdminContactDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  const fetchDetail = React.useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiClient.get(`/contact-messages/${id}`);
      const data = res.data?.data || res.data;
      setItem(data);

      if (data && !data.read_at) {
        try {
          await apiClient.post(`/contact-messages/${id}/read`);
          setItem((prev) =>
            prev
              ? {
                  ...prev,
                  read_at: new Date().toISOString(),
                  status: prev.status === "new" ? "open" : prev.status,
                }
              : prev
          );
        } catch (e) {
          console.warn("markRead failed", e);
        }
      }
    } catch (e) {
      console.error(e);
      setError("Không tải được chi tiết liên hệ.");
      setItem(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  React.useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const patch = async (payload) => {
    if (!id) return;
    setSaving(true);
    setError("");
    try {
      const res = await apiClient.patch(`/contact-messages/${id}`, payload);
      const data = res.data?.data || res.data;
      setItem(data);
    } catch (e) {
      console.error(e);
      setError("Cập nhật thất bại.");
    } finally {
      setSaving(false);
    }
  };

  const deleteThis = async () => {
    if (!window.confirm("Xoá liên hệ này? (soft delete)")) return;
    try {
      await apiClient.delete(`/contact-messages/${id}`);
      navigate("/admin/contacts");
    } catch (e) {
      console.error(e);
      setError("Xoá thất bại.");
    }
  };

  return (
    <AdminLayout title="Chi tiết liên hệ">
      <div className="admin-toolbar">
        <div className="admin-toolbar-left">
          <Link className="btn-ghost" to="/admin/contacts">
            ← Quay lại danh sách
          </Link>
        </div>
        <div className="admin-toolbar-right">
          <button className="btn-ghost" onClick={fetchDetail} disabled={loading}>
            Tải lại
          </button>
          <button className="btn-ghost btn-ghost-danger" onClick={deleteThis} disabled={saving || loading}>
            Xoá
          </button>
        </div>
      </div>

      {error && (
        <div className="admin-card" style={{ marginTop: 12 }}>
          <div style={{ color: "#ffb3b6" }}>{error}</div>
        </div>
      )}

      <div className="admin-card" style={{ marginTop: 12 }}>
        {loading ? (
          <div>Đang tải...</div>
        ) : !item ? (
          <div style={{ opacity: 0.7 }}>Không có dữ liệu.</div>
        ) : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              <div>
                <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>{item.name}</div>
                <div style={{ lineHeight: 1.7 }}>
                  <div><strong>Phone:</strong> {item.phone || "-"}</div>
                  <div><strong>Email:</strong> {item.email || "-"}</div>
                  <div><strong>Thời gian:</strong> {formatTime(item.created_at)}</div>
                </div>
              </div>

              <div style={{ lineHeight: 1.7 }}>
                <div><strong>Loại:</strong> {typeLabel(item.type)}</div>
                <div><strong>Trạng thái:</strong> {statusLabel(item.status)}</div>
                <div><strong>Đã đọc:</strong> {item.read_at ? formatTime(item.read_at) : "Chưa"}</div>
                <div><strong>Hoàn tất:</strong> {item.resolved_at ? formatTime(item.resolved_at) : "-"}</div>
              </div>
            </div>

            <div style={{ marginTop: 16 }}>
              <div style={{ fontWeight: 900, fontSize: 18 }}>
                {item.subject || "(Không có tiêu đề)"}
              </div>
              <div style={{ marginTop: 8, whiteSpace: "pre-wrap", lineHeight: 1.7 }}>
                {item.message}
              </div>
            </div>

            <div style={{ marginTop: 16, display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <select
                value={item.status || "new"}
                onChange={(e) => patch({ status: e.target.value })}
                disabled={saving}
                style={lightPillSelectStyle}
              >
                <option value="new">Chưa xử lý</option>
                <option value="open">Đang xử lý</option>
                <option value="resolved">Đã xử lý</option>
                <option value="closed">Đã đóng</option>
                <option value="spam">Spam</option>
              </select>

              <button className="btn-primary-admin" disabled={saving} onClick={() => patch({ status: "resolved" })}>
                Đánh dấu đã xử lý
              </button>

              <button className="btn-ghost" disabled={saving} onClick={() => patch({ status: "closed" })}>
                Đóng
              </button>
            </div>

            <div style={{ marginTop: 18 }}>
              <label style={{ display: "block", fontWeight: 800, marginBottom: 8 }}>
                Ghi chú nội bộ
              </label>

              <textarea
                className="admin-input"
                rows={5}
                value={item.admin_note || ""}
                onChange={(e) => setItem((prev) => ({ ...prev, admin_note: e.target.value }))}
                placeholder="Nội bộ: ghi chú hướng xử lý, kết quả gọi điện, v.v."
                style={lightTextareaStyle}
              />

              <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button className="btn-primary-admin" disabled={saving} onClick={() => patch({ admin_note: item.admin_note || "" })}>
                  Lưu ghi chú
                </button>

                <button className="btn-ghost" disabled={saving} onClick={() => setItem((prev) => ({ ...prev, admin_note: "" }))}>
                  Xoá nội dung ghi chú
                </button>
              </div>
            </div>

            <div style={{ marginTop: 16, opacity: 0.7, fontSize: 13 }}>
              <div><strong>ID:</strong> {item.id} · <strong>IP:</strong> {item.ip || "-"}</div>
              <div><strong>User Agent:</strong> {item.user_agent || "-"}</div>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminContactDetailPage;
