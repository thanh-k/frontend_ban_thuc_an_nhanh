// src/pages/admin/core/AdminCombosPage.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../../../components/admin/AdminLayout";
import { apiClient } from "../../../../api/client";

const pickError = (err) => {
  const data = err?.response?.data;
  if (data?.errors && typeof data.errors === "object") {
    const k = Object.keys(data.errors)[0];
    if (k && Array.isArray(data.errors[k]) && data.errors[k][0]) return data.errors[k][0];
  }
  return data?.message || data?.error || err?.message || "Có lỗi xảy ra. Vui lòng thử lại.";
};

const AdminCombosPage = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all"); // all | active | inactive | hidden
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState("");

  // ✅ chi tiết combo giống chi tiết thực đơn
  const [selectedCombo, setSelectedCombo] = useState(null);

  const filtered = useMemo(() => {
    if (filter === "all") return items;
    return items.filter((x) => (x.status || "").toLowerCase() === filter);
  }, [items, filter]);

  const fetchCombos = async () => {
    setLoading(true);
    setErrMsg("");
    try {
      const res = await apiClient.get("/combos");
      const data = res.data?.data || res.data || [];
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setErrMsg(pickError(e));
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCombos();
  }, []);

  // nếu lọc làm combo đang chọn không còn nằm trong list -> đóng panel
  useEffect(() => {
    if (!selectedCombo) return;
    const stillExists = filtered.some((x) => x.id === selectedCombo.id);
    if (!stillExists) setSelectedCombo(null);
  }, [filter, items]); // eslint-disable-line

  const handleDelete = async (id, e) => {
    if (e) e.stopPropagation();
    const ok = window.confirm(`Xóa combo #${id}? Thao tác này không hoàn tác.`);
    if (!ok) return;

    try {
      await apiClient.delete(`/combos/${id}`);
      // nếu đang mở panel đúng combo đó -> đóng
      if (selectedCombo && selectedCombo.id === id) setSelectedCombo(null);
      await fetchCombos();
    } catch (e2) {
      alert(pickError(e2));
    }
  };

  const formatMoney = (v) => {
    if (v == null) return "-";
    try {
      return Number(v).toLocaleString("vi-VN", { maximumFractionDigits: 0 }) + "đ";
    } catch {
      return String(v) + "đ";
    }
  };

  const statusLabel = (s) => {
    const x = (s || "").toLowerCase();
    if (x === "active") return "Đang bán";
    if (x === "inactive") return "Ngừng bán";
    if (x === "hidden") return "Tạm ẩn";
    return s || "-";
  };

  const statusPillClass = (s) => {
    const x = (s || "").toLowerCase();
    if (x === "active") return "admin-status-pill-success";
    if (x === "inactive") return "admin-status-pill-muted";
    if (x === "hidden") return "admin-status-pill-muted";
    return "admin-status-pill-muted";
  };

  // ✅ click row -> xem chi tiết
  const handleRowClick = async (cb) => {
    // Nếu list combos đang trả đủ fields, set luôn
    setSelectedCombo(cb);

    // Nếu muốn load chi tiết sâu (items món trong combo), gọi GET /combos/:id (nếu backend có)
    try {
      const res = await apiClient.get(`/combos/${cb.id}`);
      const detail = res.data?.data || res.data;
      if (detail && detail.id) setSelectedCombo(detail);
    } catch {
      // ignore: không có endpoint show thì vẫn dùng data từ list
    }
  };

  // lấy danh sách món trong combo theo nhiều kiểu backend có thể trả
  const getComboItems = (combo) => {
    if (!combo) return [];
    const a =
      combo.items ||
      combo.products ||
      combo.combo_items ||
      combo.details ||
      combo.lines ||
      [];
    return Array.isArray(a) ? a : [];
  };

  const calcFinalPrice = (cb) => {
    // ưu tiên field backend
    if (cb.final_price != null) return cb.final_price;
    if (cb.price != null) return cb.price;
    // fallback: total - discount
    const total = Number(cb.total_price || 0);
    const disc = Number(cb.discount_price || 0);
    if (!total && !disc) return null;
    return Math.max(0, total - disc);
  };

  return (
    <AdminLayout
      title="Quản lý combo món ăn"
      subtitle="Thiết lập các gói combo theo chi nhánh, chương trình ưu đãi và giá bán."
    >
      <div className="admin-toolbar">
        <button className="btn-primary" onClick={() => navigate("/admin/combos/create")}>
          + Tạo combo mới
        </button>

        <div className="admin-toolbar-filters">
          <button
            className={"btn-chip " + (filter === "all" ? "btn-chip-active" : "")}
            onClick={() => setFilter("all")}
          >
            Tất cả
          </button>
          <button
            className={"btn-chip " + (filter === "active" ? "btn-chip-active" : "")}
            onClick={() => setFilter("active")}
          >
            Đang bán
          </button>
          <button
            className={"btn-chip " + (filter === "inactive" ? "btn-chip-active" : "")}
            onClick={() => setFilter("inactive")}
          >
            Ngừng bán
          </button>
          <button
            className={"btn-chip " + (filter === "hidden" ? "btn-chip-active" : "")}
            onClick={() => setFilter("hidden")}
          >
            Tạm ẩn
          </button>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h3>Danh sách combo</h3>
          <span className="admin-card-sub">{loading ? "Đang tải..." : `${filtered.length} combo`}</span>
        </div>

        {errMsg && (
          <div className="alert alert-error" style={{ marginBottom: 12 }}>
            {errMsg}
          </div>
        )}

        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Tên combo</th>
              <th>Giá gốc</th>
              <th>Giảm</th>
              <th>Trạng thái</th>
              <th style={{ textAlign: "right" }}>Thao tác</th>
            </tr>
          </thead>

          <tbody>
            {!loading && filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ opacity: 0.7, padding: 18 }}>
                  Chưa có combo nào.
                </td>
              </tr>
            ) : (
              filtered.map((cb) => (
                <tr
                  key={cb.id}
                  onClick={() => handleRowClick(cb)}
                  style={{ cursor: "pointer" }}
                >
                  <td>{cb.id}</td>
                  <td>{cb.name}</td>
                  <td>{formatMoney(cb.total_price)}</td>
                  <td>{formatMoney(cb.discount_price)}</td>
                  <td>
                    <span className={"admin-status-pill " + statusPillClass(cb.status)}>
                      {statusLabel(cb.status)}
                    </span>
                  </td>

                  <td style={{ textAlign: "right" }}>
                    <button
                      className="btn-ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/admin/combos/${cb.id}/edit`);
                      }}
                    >
                      Sửa
                    </button>
                    <button
                      className="btn-ghost btn-ghost-danger"
                      onClick={(e) => handleDelete(cb.id, e)}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* ✅ Panel chi tiết combo (giống chi tiết thực đơn) */}
        {selectedCombo && (
          <div className="menu-detail-panel" style={{ marginTop: 18 }}>
            <div>
              {/* nếu backend có thumb/image cho combo */}
              {selectedCombo.thumb || selectedCombo.image ? (
                <img
                  className="menu-detail-image"
                  src={(selectedCombo.thumb || selectedCombo.image || "").toString()}
                  alt={selectedCombo.name}
                />
              ) : (
                <div className="menu-detail-image-placeholder">Không có ảnh combo</div>
              )}
            </div>

            <div>
              <div className="menu-detail-top">
                <div>
                  <h2 className="menu-detail-title" style={{ marginBottom: 6 }}>
                    {selectedCombo.name || "-"}
                  </h2>

                  <div className="menu-detail-sub">
                    ID: <strong>{selectedCombo.id}</strong>
                  </div>

                  <div className="menu-detail-sub">
                    Trạng thái:{" "}
                    <span className={"admin-status-pill " + statusPillClass(selectedCombo.status)}>
                      {statusLabel(selectedCombo.status)}
                    </span>
                  </div>
                </div>

                <button className="btn-ghost" onClick={() => setSelectedCombo(null)}>
                  Đóng
                </button>
              </div>

              <div className="menu-detail-meta" style={{ marginTop: 10 }}>
                <div>
                  Giá gốc: <strong>{formatMoney(selectedCombo.total_price)}</strong>
                </div>
                <div>
                  Giảm: <strong>{formatMoney(selectedCombo.discount_price)}</strong>
                </div>
                <div>
                  Giá sau giảm:{" "}
                  <strong>{formatMoney(calcFinalPrice(selectedCombo))}</strong>
                </div>
              </div>

              <div className="menu-detail-desc">
                <div className="menu-detail-desc-label">Mô tả:</div>
                <div
                  className={
                    "menu-detail-desc-text " + (selectedCombo.description ? "" : "is-empty")
                  }
                >
                  {selectedCombo.description || "Chưa có mô tả cho combo này."}
                </div>
              </div>

              {/* danh sách món trong combo */}
              <div className="menu-detail-desc" style={{ marginTop: 14 }}>
                <div className="menu-detail-desc-label">Món trong combo:</div>

                {getComboItems(selectedCombo).length === 0 ? (
                  <div className="menu-detail-desc-text is-empty">
                    Chưa có danh sách món trong combo (backend chưa trả items).
                  </div>
                ) : (
                  <div style={{ display: "grid", gap: 8 }}>
                    {getComboItems(selectedCombo).map((it, idx) => {
                      const name = it.name || it.product_name || it.product?.name || `Món #${idx + 1}`;
                      const qty = it.qty || it.quantity || it.pivot?.quantity || 1;
                      const price =
                        it.price ??
                        it.unit_price ??
                        it.product?.price ??
                        null;

                      return (
                        <div
                          key={it.id || idx}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: 12,
                            padding: "10px 12px",
                            borderRadius: 12,
                            border: "1px solid rgba(255,106,0,0.16)",
                            background: "rgba(255,106,0,0.06)",
                          }}
                        >
                          <div style={{ fontWeight: 800, color: "#111827" }}>
                            {name}
                            <span style={{ marginLeft: 10, opacity: 0.75, fontWeight: 700 }}>
                              x{qty}
                            </span>
                          </div>

                          <div style={{ fontWeight: 800 }}>
                            {price == null ? "-" : formatMoney(price)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminCombosPage;
