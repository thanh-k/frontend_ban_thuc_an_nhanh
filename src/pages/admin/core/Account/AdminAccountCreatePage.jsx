// src/pages/admin/core/AdminAccountCreatePage.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../../../components/admin/AdminLayout";
import { apiClient } from "../../../../api/client";

const AdminAccountCreatePage = () => {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [role, setRole] = useState("STAFF");

  // ✅ branch từ DB
  const [branches, setBranches] = useState([]);
  const [branchName, setBranchName] = useState("");

  const needBranch = useMemo(
    () => role === "BRANCH" || role === "STAFF",
    [role]
  );

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // ===== LOAD BRANCHES =====
  useEffect(() => {
    const loadBranches = async () => {
      try {
        const res = await apiClient.get("/branches");
        const items = res.data?.data || res.data || [];
        setBranches(items);

        // auto chọn chi nhánh đầu tiên cho STAFF/BRANCH
        if (items.length > 0 && !branchName) {
          setBranchName(items[0].name);
        }
      } catch (err) {
        console.error("Lỗi load branches:", err);
      }
    };

    loadBranches();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!username.trim() || !password || !passwordConfirm) {
      setErrorMsg("Vui lòng nhập Username, Mật khẩu và Xác nhận mật khẩu.");
      return;
    }

    if (password !== passwordConfirm) {
      setErrorMsg("Mật khẩu xác nhận không khớp.");
      return;
    }

    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setErrorMsg("Vui lòng nhập đầy đủ Họ tên, Email và Số điện thoại.");
      return;
    }

    if (needBranch && !branchName) {
      setErrorMsg("Vui lòng chọn Chi nhánh.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        username: username.trim(),
        password,
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role,
        is_active: 1,
        ...(needBranch ? { branch_name: branchName } : {}),
      };

      await apiClient.post("/users", payload);

      setSuccessMsg("Tạo tài khoản mới thành công!");
      setTimeout(() => navigate("/admin/accounts"), 600);
    } catch (err) {
      console.error("Lỗi tạo user:", err);
      setErrorMsg(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Có lỗi khi tạo tài khoản."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title="Thêm tài khoản mới"
      subtitle="Tạo mới tài khoản đăng nhập cho hệ thống Fast Food"
    >
      <div className="admin-card">
        <form className="admin-form admin-form-grid-2" onSubmit={handleSubmit}>
          {errorMsg && (
            <div className="alert alert-error span-2">{errorMsg}</div>
          )}
          {successMsg && (
            <div className="alert alert-success span-2">{successMsg}</div>
          )}

          <div className="form-row">
            <label>Username *</label>
            <input value={username} onChange={(e) => setUsername(e.target.value)} />
          </div>

          <div className="form-row">
            <label>Họ và tên *</label>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>

          <div className="form-row">
            <label>Email *</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          <div className="form-row">
            <label>Số điện thoại *</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>

          <div className="form-row">
            <label>Mật khẩu *</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="form-row">
            <label>Nhập lại mật khẩu *</label>
            <input
              type="password"
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
            />
          </div>

          <div className="form-row">
            <label>Vai trò *</label>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="STAFF">Nhân viên</option>
              <option value="BRANCH">Quản lý chi nhánh</option>
              <option value="OWNER">Chủ hệ thống</option>
            </select>
          </div>

          {/* ===== CHI NHÁNH TỪ DB ===== */}
          <div className="form-row">
            <label>Chi nhánh {needBranch ? "*" : ""}</label>
            <select
              value={branchName}
              onChange={(e) => setBranchName(e.target.value)}
              disabled={!needBranch}
            >
              {!needBranch && <option value="">Không áp dụng</option>}
              {branches.map((b) => (
                <option key={b.id} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>
            {needBranch && (
              <small style={{ opacity: 0.7 }}>
                Lấy từ bảng chi nhánh trong hệ thống
              </small>
            )}
          </div>

          <div className="form-actions span-2">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate("/admin/accounts")}
              disabled={saving}
            >
              Hủy
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Đang lưu..." : "Tạo tài khoản"}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
};

export default AdminAccountCreatePage;
