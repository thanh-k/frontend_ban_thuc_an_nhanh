// src/pages/admin/owner_staff_branch/branch/reservations/BranchReservationsPage.jsx
import React, { useEffect, useMemo, useState, useCallback } from "react";
import O_S_BLayout from "../../../../components/admin/owner_staff_branch/O_S_BLayout";
import { apiClient } from "../../../../api/client";
import { useAuth } from "../../../../components/admin/context/AuthContext";

const BranchReservationsPage = () => {
  const { user } = useAuth();

  // ✅ hỗ trợ nhiều shape user: branch_id | branch.id | branchId | branch.branch_id
  const branchId = useMemo(() => {
    const v =
      user?.branch_id ??
      user?.branchId ??
      user?.branch?.id ??
      user?.branch?.branch_id ??
      null;
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : null;
  }, [user]);

  const branchName = user?.branch?.name || user?.branch_name || "";

  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [approvingId, setApprovingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ✅ không còn table_id (backend tự chọn/ghép bàn)
  const [form, setForm] = useState({
    customer_name: "",
    phone: "",
    email: "",
    reserve_date: "",
    reserve_time: "",
    guest_count: 2,
    service_type: "dine_in", // dine_in | party
    table_type: "regular",   // regular | vip (chỉ dùng khi dine_in)
    note: "",
  });

  const setField = (key, val) => {
    setForm((prev) => {
      // party không dùng loại bàn
      if (key === "service_type" && val === "party") {
        return { ...prev, service_type: val, table_type: "" };
      }
      // quay lại dine_in thì set default table_type nếu rỗng
      if (key === "service_type" && val === "dine_in") {
        return {
          ...prev,
          service_type: val,
          table_type: prev.table_type || "regular",
        };
      }
      return { ...prev, [key]: val };
    });
    setSuccess("");
    setError("");
  };

  const fetchReservations = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiClient.get("/admin/reservations");
      const data = res.data?.data || res.data || [];
      setReservations(Array.isArray(data) ? data : []);
    } catch (e) {
      setError("Không thể tải danh sách đặt bàn");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  const handleAddReservation = async (e) => {
    e.preventDefault();

    if (!branchId) {
      setError("Không lấy được branch_id từ user. Kiểm tra /auth/me đã trả branch_id chưa.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      // ✅ KHÔNG gửi table_id => backend tự chọn/ghép bàn
      await apiClient.post("/reservations", {
        ...form,
        branch_id: branchId,
        guest_count: Number(form.guest_count),
        service_type: form.service_type,
        table_type: form.service_type === "dine_in" ? (form.table_type || "regular") : null,
      });

      setSuccess("Đã thêm đặt bàn thành công! (Hệ thống đã tự gán bàn)");
      setForm({
        customer_name: "",
        phone: "",
        email: "",
        reserve_date: "",
        reserve_time: "",
        guest_count: 2,
        service_type: "dine_in",
        table_type: "regular",
        note: "",
      });

      fetchReservations();
    } catch (err) {
      setError(err?.response?.data?.message || "Lỗi khi thêm đặt bàn");
    } finally {
      setSubmitting(false);
    }
  };

  // ✅ duyệt phiếu (đổi endpoint theo backend bạn)
  const handleApprove = async (id) => {
    setApprovingId(id);
    setError("");
    setSuccess("");
    try {
      await apiClient.patch(`/admin/reservations/${id}/approve`);
      setSuccess("Đã duyệt phiếu đặt bàn!");
      fetchReservations();
    } catch (err) {
      setError(err?.response?.data?.message || "Duyệt thất bại");
    } finally {
      setApprovingId(null);
    }
  };

  const pendingItems = useMemo(
    () => reservations.filter((r) => r.status === "pending" || r.status === "new"),
    [reservations]
  );

  const approvedItems = useMemo(
    () => reservations.filter((r) => r.status === "confirmed" || r.status === "completed"),
    [reservations]
  );

  // ✅ Hiển thị bàn:
  // - ưu tiên admin_note (backend có thể ghi: "Bàn ghép: 1 & 2")
  // - fallback table.table_no
  // - fallback parse note nếu backend ghi [AUTO_TABLE]
  const renderTableCell = (r) => {
    if (r?.admin_note) return r.admin_note;

    if (r?.table?.table_no) return `Bàn ${r.table.table_no}`;

    const note = String(r?.note || "");
    const idx = note.indexOf("[AUTO_TABLE]");
    if (idx >= 0) return note.slice(idx).replace("[AUTO_TABLE]", "Auto:").trim();

    return "N/A";
  };

  return (
    <O_S_BLayout title="Quản lý Đặt bàn">
      <div className="branch-two-col" style={{ color: "#000" }}>
        {/* ===== YÊU CẦU MỚI ===== */}
        <div className="admin-card" style={{ backgroundColor: "#fff", border: "1px solid #eee" }}>
          <div className="admin-card-title-row">
            <h2 style={{ color: "#000" }}>
              Yêu cầu mới (Chi nhánh: {branchName || `#${branchId || "?"}`})
            </h2>
            <button className="btn-ghost" onClick={fetchReservations} type="button">
              Tải lại
            </button>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Khách hàng</th>
                  <th>Thời gian</th>
                  <th>Gán bàn</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={4} align="center">Đang tải...</td></tr>
                ) : pendingItems.length === 0 ? (
                  <tr><td colSpan={4} align="center">Hết yêu cầu mới</td></tr>
                ) : (
                  pendingItems.map((r) => (
                    <tr key={r.id}>
                      <td>
                        {r.customer_name}
                        <br />
                        <small>{r.phone}</small>
                      </td>
                      <td>
                        {r.reserve_date}
                        <br />
                        <small>{r.reserve_time}</small>
                      </td>
                      <td>{renderTableCell(r)}</td>
                      <td>
                        <button
                          className="btn-primary btn-sm"
                          type="button"
                          disabled={approvingId === r.id}
                          onClick={() => handleApprove(r.id)}
                        >
                          {approvingId === r.id ? "Đang duyệt..." : "Duyệt"}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ===== PHIẾU ĐÃ DUYỆT ===== */}
        <div className="admin-card" style={{ backgroundColor: "#fff", border: "1px solid #eee" }}>
          <h2 style={{ color: "#000" }}>Phiếu đã duyệt</h2>
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Bàn</th>
                  <th>Khách hàng</th>
                  <th>Giờ</th>
                </tr>
              </thead>
              <tbody>
                {approvedItems.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{renderTableCell(r)}</strong></td>
                    <td>{r.customer_name}</td>
                    <td>{r.reserve_time}</td>
                  </tr>
                ))}
                {approvedItems.length === 0 && (
                  <tr><td colSpan={3} align="center">Chưa có phiếu duyệt</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ===== FORM THÊM ĐẶT BÀN ===== */}
      <div className="admin-card" style={{ marginTop: 24, backgroundColor: "#fff", border: "1px solid #eee" }}>
        <h2 style={{ color: "#000", marginBottom: 20 }}>
          Thêm đặt bàn giúp khách (Hệ thống tự chọn bàn)
        </h2>

        {success && <div className="form-alert form-alert-success" style={{ marginBottom: 15 }}>{success}</div>}
        {error && <div className="form-alert form-alert-error" style={{ marginBottom: 15 }}>{error}</div>}

        <form
          className="admin-form"
          onSubmit={handleAddReservation}
          style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "15px" }}
        >
          <div className="admin-form-row">
            <label>Họ và tên *</label>
            <input
              className="admin-input"
              value={form.customer_name}
              onChange={(e) => setField("customer_name", e.target.value)}
              required
            />
          </div>

          <div className="admin-form-row">
            <label>Số điện thoại *</label>
            <input
              className="admin-input"
              value={form.phone}
              onChange={(e) => setField("phone", e.target.value)}
              required
            />
          </div>

          <div className="admin-form-row">
            <label>Email</label>
            <input
              className="admin-input"
              type="email"
              value={form.email}
              onChange={(e) => setField("email", e.target.value)}
            />
          </div>

          <div className="admin-form-row">
            <label>Ngày đặt *</label>
            <input
              className="admin-input"
              type="date"
              value={form.reserve_date}
              onChange={(e) => setField("reserve_date", e.target.value)}
              required
            />
          </div>

          <div className="admin-form-row">
            <label>Giờ đặt *</label>
            <input
              className="admin-input"
              type="time"
              value={form.reserve_time}
              onChange={(e) => setField("reserve_time", e.target.value)}
              required
            />
          </div>

          <div className="admin-form-row">
            <label>Số khách *</label>
            <input
              className="admin-input"
              type="number"
              min="1"
              value={form.guest_count}
              onChange={(e) => setField("guest_count", e.target.value)}
              required
            />
          </div>

          <div className="admin-form-row">
            <label>Dịch vụ</label>
            <select
              className="admin-select"
              value={form.service_type}
              onChange={(e) => setField("service_type", e.target.value)}
            >
              <option value="dine_in">Ăn tại bàn</option>
              <option value="party">Tiệc</option>
            </select>
          </div>

          <div className="admin-form-row">
            <label>Loại bàn</label>
            <select
              className="admin-select"
              value={form.table_type}
              onChange={(e) => setField("table_type", e.target.value)}
              disabled={form.service_type === "party"}
            >
              <option value="regular">Thường</option>
              <option value="vip">VIP</option>
            </select>
          </div>

          <div className="admin-form-row">
            <label>Ghi chú</label>
            <input
              className="admin-input"
              value={form.note}
              onChange={(e) => setField("note", e.target.value)}
              placeholder="Yêu cầu đặc biệt..."
            />
          </div>

          <div style={{ gridColumn: "span 3", textAlign: "right" }}>
            <button
              type="submit"
              className="btn-primary"
              style={{ width: "220px" }}
              disabled={submitting}
            >
              {submitting ? "Đang xử lý..." : "+ Tạo phiếu đặt bàn"}
            </button>
          </div>
        </form>
      </div>
    </O_S_BLayout>
  );
};

export default BranchReservationsPage;
