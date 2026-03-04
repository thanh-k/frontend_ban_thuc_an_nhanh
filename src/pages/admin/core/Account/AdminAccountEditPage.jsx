import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AdminLayout from "../../../../components/admin/AdminLayout";
import { apiClient } from "../../../../api/client";

const ROLE_LABELS = {
  OWNER: "Owner",
  ADMIN: "Admin",
  BRANCH: "Quản lý chi nhánh",
  STAFF: "Nhân viên",
};

const normalizePhone = (s) => String(s || "").replace(/\D+/g, "");

const AdminAccountEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [branches, setBranches] = useState([]);

  const [form, setForm] = useState({
    username: "",
    full_name: "",
    phone: "",
    email: "",
    role: "STAFF",
    branch_id: "",
    status: "active", // active | locked
    // password: optional
    password: "",
    password_confirm: "",
  });

  const setField = (k, v) => {
    setSuccess("");
    setError("");
    setForm((prev) => ({ ...prev, [k]: v }));
  };

  const needBranch = useMemo(() => {
    const r = String(form.role || "").toUpperCase();
    return r === "BRANCH" || r === "STAFF";
  }, [form.role]);

  const fetchBranches = async () => {
    try {
      const res = await apiClient.get("/branches");
      const list = res.data?.data || res.data || [];
      setBranches(Array.isArray(list) ? list : []);
    } catch (e) {
      // không chặn UX
      console.warn("Load branches failed", e);
      setBranches([]);
    }
  };

  const fetchUser = async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await apiClient.get(`/users/${id}`);
      const u = res.data?.data || res.data;

      setForm({
        username: u?.username || "",
        full_name: u?.full_name || "",
        phone: u?.phone || "",
        email: u?.email || "",
        role: u?.role || "STAFF",
        branch_id: u?.branch_id ? String(u.branch_id) : "",
        status: (u?.status || "active").toLowerCase(),
        password: "",
        password_confirm: "",
      });
    } catch (e) {
      console.error(e);
      setError("Không tải được thông tin tài khoản.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // nếu đổi role mà không cần branch -> clear branch_id
  useEffect(() => {
    if (!needBranch && form.branch_id) {
      setForm((p) => ({ ...p, branch_id: "" }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needBranch]);

  const clientValidate = () => {
    if (!form.username.trim()) return "Vui lòng nhập username.";
    if (!form.full_name.trim()) return "Vui lòng nhập họ tên.";

    // phone/email optional (tuỳ bạn). Nếu muốn bắt buộc thì đổi.
    const phone = normalizePhone(form.phone);
    if (phone && !/^0\d{9}$/.test(phone)) return "SĐT không hợp lệ (phải 10 số và bắt đầu bằng 0).";

    if (form.email?.trim()) {
      // cho phép .com như bạn đang dùng ở booking; nếu muốn mở rộng domain -> sửa regex
      const ok = /^[A-Za-z0-9][A-Za-z0-9._%+-]*@[A-Za-z0-9.-]+\.com$/i.test(form.email.trim());
      if (!ok) return "Email không hợp lệ (vd: abc@gmail.com).";
    }

    const role = String(form.role || "").toUpperCase();
    if (!["OWNER", "ADMIN", "BRANCH", "STAFF"].includes(role)) return "Vai trò không hợp lệ.";

    if (needBranch && !form.branch_id) return "Vui lòng chọn chi nhánh cho vai trò này.";

    if (form.password || form.password_confirm) {
      if (String(form.password).length < 6) return "Mật khẩu mới phải >= 6 ký tự.";
      if (form.password !== form.password_confirm) return "Xác nhận mật khẩu không khớp.";
    }

    if (!["active", "locked"].includes(String(form.status || "").toLowerCase()))
      return "Trạng thái không hợp lệ.";

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const msg = clientValidate();
    if (msg) {
      setError(msg);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        username: form.username.trim(),
        full_name: form.full_name.trim(),
        phone: normalizePhone(form.phone) || null,
        email: form.email?.trim() || null,
        role: String(form.role || "").toUpperCase(),
        status: String(form.status || "active").toLowerCase(),
        branch_id: needBranch ? Number(form.branch_id) : null,
      };

      // chỉ gửi password khi có nhập
      if (form.password) payload.password = form.password;

      await apiClient.put(`/users/${id}`, payload);

      setSuccess("Đã cập nhật tài khoản thành công!");
      // nếu muốn quay về list ngay:
      // navigate("/admin/accounts");
    } catch (e) {
      console.error(e);
      const msg =
        e?.response?.data?.message ||
        (e?.response?.status === 422 ? "Dữ liệu không hợp lệ." : "Cập nhật thất bại. Vui lòng thử lại.");
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const title = `Sửa tài khoản #${id}`;

  return (
    <AdminLayout title={title}>
      <div className="admin-card" style={{ marginBottom: 12 }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <Link className="btn-outline" to="/admin/accounts">
            ← Quay lại danh sách
          </Link>

          <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
            <button className="btn-outline" onClick={fetchUser} disabled={loading || saving}>
              Tải lại
            </button>
            <button className="btn-outline" onClick={() => navigate("/admin/accounts")} disabled={saving}>
              Đóng
            </button>
          </div>
        </div>

        {error && <div style={{ marginTop: 8, color: "crimson" }}>{error}</div>}
        {success && <div style={{ marginTop: 8, color: "#1c7c3a", fontWeight: 700 }}>{success}</div>}
      </div>

      <div className="admin-card">
        {loading ? (
          <div>Đang tải...</div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div style={{ flex: 1 }}>
                <label style={{ display: "block", fontWeight: 700, marginBottom: 6 }}>Username *</label>
                <input
                  className="admin-input"
                  value={form.username}
                  onChange={(e) => setField("username", e.target.value)}
                  placeholder="vd: thanh123"
                />
              </div>

              <div style={{ flex: 1 }}>
                <label style={{ display: "block", fontWeight: 700, marginBottom: 6 }}>Họ tên *</label>
                <input
                  className="admin-input"
                  value={form.full_name}
                  onChange={(e) => setField("full_name", e.target.value)}
                  placeholder="vd: Nguyễn Văn A"
                />
              </div>
            </div>

            <div className="form-row">
              <div style={{ flex: 1 }}>
                <label style={{ display: "block", fontWeight: 700, marginBottom: 6 }}>Số điện thoại</label>
                <input
                  className="admin-input"
                  value={form.phone}
                  onChange={(e) => setField("phone", e.target.value)}
                  placeholder="vd: 0123456789"
                  inputMode="numeric"
                />
              </div>

              <div style={{ flex: 1 }}>
                <label style={{ display: "block", fontWeight: 700, marginBottom: 6 }}>Email</label>
                <input
                  className="admin-input"
                  value={form.email}
                  onChange={(e) => setField("email", e.target.value)}
                  placeholder="vd: abc@gmail.com"
                />
              </div>
            </div>

            <div className="form-row">
              <div style={{ flex: 1 }}>
                <label style={{ display: "block", fontWeight: 700, marginBottom: 6 }}>Vai trò *</label>
                <select className="admin-select" value={form.role} onChange={(e) => setField("role", e.target.value)}>
                  {Object.keys(ROLE_LABELS).map((k) => (
                    <option key={k} value={k}>
                      {ROLE_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ flex: 1 }}>
                <label style={{ display: "block", fontWeight: 700, marginBottom: 6 }}>Trạng thái *</label>
                <select className="admin-select" value={form.status} onChange={(e) => setField("status", e.target.value)}>
                  <option value="active">Hoạt động</option>
                  <option value="locked">Đã khóa</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div style={{ flex: 1 }}>
                <label style={{ display: "block", fontWeight: 700, marginBottom: 6 }}>
                  Chi nhánh {needBranch ? "*" : "(không bắt buộc)"}
                </label>
                <select
                  className="admin-select"
                  value={form.branch_id}
                  disabled={!needBranch}
                  onChange={(e) => setField("branch_id", e.target.value)}
                >
                  <option value="">
                    {needBranch ? "-- Chọn chi nhánh --" : "Vai trò này không gắn chi nhánh"}
                  </option>
                  {branches.map((b) => (
                    <option key={b.id} value={String(b.id)}>
                      {b.name || `Chi nhánh #${b.id}`}
                    </option>
                  ))}
                </select>
                <div style={{ marginTop: 6, opacity: 0.7, fontSize: 13 }}>
                  * BRANCH/STAFF nên có chi nhánh để lọc quyền.
                </div>
              </div>
            </div>

            {/* Đổi mật khẩu (optional) */}
            <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid rgba(0,0,0,0.06)" }}>
              <div style={{ fontWeight: 800, marginBottom: 8 }}>Đổi mật khẩu (tuỳ chọn)</div>
              <div className="form-row">
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", fontWeight: 700, marginBottom: 6 }}>Mật khẩu mới</label>
                  <input
                    className="admin-input"
                    type="password"
                    value={form.password}
                    onChange={(e) => setField("password", e.target.value)}
                    placeholder="Nhập nếu muốn đổi"
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", fontWeight: 700, marginBottom: 6 }}>Xác nhận mật khẩu</label>
                  <input
                    className="admin-input"
                    type="password"
                    value={form.password_confirm}
                    onChange={(e) => setField("password_confirm", e.target.value)}
                    placeholder="Nhập lại mật khẩu"
                  />
                </div>
              </div>
            </div>

            <div style={{ marginTop: 14, display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button type="button" className="btn-outline" disabled={saving} onClick={() => navigate("/admin/accounts")}>
                Hủy
              </button>
              <button type="submit" className="btn-primary-admin" disabled={saving}>
                {saving ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </div>
          </form>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminAccountEditPage;
