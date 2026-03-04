// src/pages/admin/AuthLoginPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiClient } from "../../api/client";
import { useAuth } from "../../components/admin/context/AuthContext";

const AuthLoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const res = await apiClient.post("/auth/login", {
        username: username.trim(),
        password,
      });

      const token = res.data?.token;
      const user = res.data?.user;

      if (!token || !user) {
        setError("Dữ liệu trả về không hợp lệ (thiếu token/user).");
        return;
      }

      login(token, user);

      // Backend trả user.role: OWNER|ADMIN|BRANCH|STAFF
      switch (user.role) {
        case "OWNER":
          navigate("/owner", { replace: true });
          break;
        case "ADMIN":
          navigate("/admin", { replace: true });
          break;
        case "BRANCH":
          navigate("/branch", { replace: true });
          break;
        case "STAFF":
          navigate("/staff", { replace: true });
          break;
        default:
          navigate("/", { replace: true });
      }
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Không kết nối được server. Vui lòng thử lại."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page page-auth">
      <div
        className="container"
        style={{ maxWidth: 420, margin: "40px auto", padding: "20px" }}
      >
        <h1 style={{ textAlign: "center", marginBottom: 24 }}>
          Đăng nhập hệ thống
        </h1>

        <form onSubmit={handleSubmit}>
          <label style={{ display: "block", marginBottom: 12 }}>
            Tên đăng nhập (username)
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Nhập username"
              required
              disabled={loading}
              style={{ width: "100%", padding: 8, marginTop: 4 }}
              autoComplete="username"
            />
          </label>

          <label style={{ display: "block", marginBottom: 12 }}>
            Mật khẩu
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
              required
              disabled={loading}
              style={{ width: "100%", padding: 8, marginTop: 4 }}
              autoComplete="current-password"
            />
          </label>

          {error && <p style={{ color: "red", marginBottom: 12 }}>{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
            style={{ width: "100%", padding: "10px 0" }}
          >
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
        </form>
      </div>
    </section>
  );
};

export default AuthLoginPage;
