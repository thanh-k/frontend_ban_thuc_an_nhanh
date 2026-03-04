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

const money = (v) => {
  if (v == null) return "-";
  try {
    return Number(v).toLocaleString("vi-VN", { maximumFractionDigits: 0 }) + "đ";
  } catch {
    return String(v) + "đ";
  }
};

// ✅ CHỈ GỬI item có product_id -> FIX 422
const normalizeItems = (rawItems) => {
  return (rawItems || [])
    .filter((it) => String(it.product_id || "").trim() !== "")
    .map((it) => ({
      product_id: String(it.product_id),
      qty: Math.max(1, parseInt(it.qty || 1, 10)),
      unit_price: Math.max(0, Number(it.unit_price || 0)),
    }));
};

const AdminComboCreatePage = () => {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [status, setStatus] = useState("active"); // active|inactive|hidden
  const [discountPrice, setDiscountPrice] = useState("");

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([{ product_id: "", qty: 1, unit_price: "" }]);

  const [saving, setSaving] = useState(false);
  const [errMsg, setErrMsg] = useState("");

  const totalFromItems = useMemo(() => {
    const cleaned = normalizeItems(items);
    return cleaned.reduce((sum, it) => sum + it.qty * it.unit_price, 0);
  }, [items]);

  const loadProducts = async () => {
    const res = await apiClient.get("/products");
    const data = res.data?.data || res.data || [];
    setProducts(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    loadProducts().catch(() => setProducts([]));
  }, []);

  const handleImageChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) {
      setImageFile(null);
      setImagePreview("");
      return;
    }
    if (!f.type.startsWith("image/")) {
      setErrMsg("Vui lòng chọn file ảnh hợp lệ (jpg, png, ...).");
      return;
    }
    setErrMsg("");
    setImageFile(f);
    setImagePreview(URL.createObjectURL(f));
  };

  const setItem = (idx, patch) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const addItem = () => setItems((prev) => [...prev, { product_id: "", qty: 1, unit_price: "" }]);
  const removeItem = (idx) => setItems((prev) => prev.filter((_, i) => i !== idx));

  const onPickProduct = (idx, productId) => {
    const p = products.find((x) => String(x.id) === String(productId));
    setItem(idx, {
      product_id: productId,
      unit_price: p?.price != null ? String(p.price) : "",
    });
  };

  const validate = () => {
    if (!name.trim()) return "Vui lòng nhập Tên combo.";

    const cleaned = normalizeItems(items);
    if (cleaned.length === 0) return "Vui lòng chọn ít nhất 1 món trong combo.";

    for (const it of cleaned) {
      if (!it.product_id) return "Vui lòng chọn món hợp lệ.";
      if (!Number.isFinite(it.qty) || it.qty <= 0) return "Số lượng (qty) phải > 0.";
      if (!Number.isFinite(it.unit_price) || it.unit_price < 0) return "Đơn giá (unit_price) không hợp lệ.";
    }
    return "";
  };

  const buildFormData = () => {
    const fd = new FormData();
    fd.append("name", name.trim());
    fd.append("status", status);
    if (discountPrice !== "") fd.append("discount_price", String(discountPrice));
    if (imageFile) fd.append("image", imageFile);

    const cleaned = normalizeItems(items);

    // ✅ QUAN TRỌNG: đúng format array cho Laravel
    cleaned.forEach((it, idx) => {
      fd.append(`items[${idx}][product_id]`, it.product_id);
      fd.append(`items[${idx}][qty]`, String(it.qty));
      fd.append(`items[${idx}][unit_price]`, String(it.unit_price));
    });

    return fd;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrMsg("");

    const v = validate();
    if (v) return setErrMsg(v);

    setSaving(true);
    try {
      const fd = buildFormData();
      await apiClient.post("/combos", fd); // axios tự set multipart
      navigate("/admin/combos", { replace: true });
    } catch (err) {
      setErrMsg(pickError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="Tạo combo mới" subtitle="Chọn các món trong combo, số lượng và giá bán.">
      <div className="admin-card">
        {errMsg && <div className="alert alert-error" style={{ marginBottom: 12 }}>{errMsg}</div>}

        <form onSubmit={handleSubmit}>
          <div
            className="combo-grid-2col"
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 320px) minmax(0, 1fr)",
              gap: 18,
              alignItems: "start",
            }}
          >
            {/* LEFT: Ảnh + tổng */}
            <div
              style={{
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 16,
                padding: 14,
                background: "#14141f",
                height: "fit-content",
                minWidth: 0,
              }}
            >
              <div style={{ fontSize: 13, opacity: 0.9, marginBottom: 10 }}>Ảnh combo</div>

              <div
                style={{
                  width: "100%",
                  aspectRatio: "4/3",
                  borderRadius: 14,
                  overflow: "hidden",
                  border: "1px solid rgba(255,255,255,0.12)",
                  background: "#2b2b3d",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {imagePreview ? (
                  <img src={imagePreview} alt="preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <span style={{ fontSize: 12, opacity: 0.7 }}>Chưa chọn ảnh</span>
                )}
              </div>

              <div style={{ marginTop: 10 }}>
                <input type="file" accept="image/*" onChange={handleImageChange} />
              </div>

              <div style={{ marginTop: 12, fontSize: 13, opacity: 0.9 }}>
                Tổng giá gốc (từ items): <strong>{money(totalFromItems)}</strong>
              </div>
            </div>

            {/* RIGHT: Form */}
            <div className="admin-form" style={{ minWidth: 0 }}>
              <div className="form-row">
                <label>Tên combo *</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ví dụ: Combo Pizza"
                  style={{ width: "100%", minWidth: 0 }}
                />
              </div>

              <div className="form-row">
                <label>Trạng thái</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  style={{ width: "100%", minWidth: 0 }}
                >
                  <option value="active">Đang bán</option>
                  <option value="inactive">Ngừng bán</option>
                  <option value="hidden">Tạm ẩn</option>
                </select>
              </div>

              <div className="form-row">
                <label>Giá giảm (tuỳ chọn)</label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={discountPrice}
                  onChange={(e) => setDiscountPrice(e.target.value)}
                  placeholder="Ví dụ: 50000"
                  style={{ width: "100%", minWidth: 0 }}
                />
              </div>

              <div className="form-row" style={{ marginTop: 10 }}>
                <label>Danh sách món trong combo *</label>

                <div style={{ display: "grid", gap: 10 }}>
                  {items.map((it, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "minmax(0, 1fr) 110px 140px 70px",
                        gap: 10,
                        alignItems: "center",
                      }}
                    >
                      <select
                        value={it.product_id}
                        onChange={(e) => onPickProduct(idx, e.target.value)}
                        style={{ width: "100%", minWidth: 0 }}
                      >
                        <option value="">-- Chọn món --</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            #{p.id} - {p.name}
                          </option>
                        ))}
                      </select>

                      <input
                        type="number"
                        min="1"
                        value={it.qty}
                        onChange={(e) => setItem(idx, { qty: e.target.value })}
                        placeholder="Qty"
                        style={{ width: "100%", minWidth: 0 }}
                      />

                      <input
                        type="number"
                        min="0"
                        step="1000"
                        value={it.unit_price}
                        onChange={(e) => setItem(idx, { unit_price: e.target.value })}
                        placeholder="Đơn giá"
                        style={{ width: "100%", minWidth: 0 }}
                      />

                      <button
                        type="button"
                        className="btn-ghost btn-ghost-danger"
                        onClick={() => removeItem(idx)}
                        disabled={items.length === 1}
                      >
                        Xóa
                      </button>
                    </div>
                  ))}
                </div>

                <button type="button" className="btn-secondary" style={{ marginTop: 10 }} onClick={addItem}>
                  + Thêm món
                </button>
              </div>

              <div className="form-actions" style={{ marginTop: 14 }}>
                <button type="button" className="btn-secondary" onClick={() => navigate("/admin/combos")}>
                  Hủy
                </button>
                <button type="submit" className="btn-primary" disabled={saving} style={{ marginLeft: 12 }}>
                  {saving ? "Đang lưu..." : "Tạo combo"}
                </button>
              </div>
            </div>
          </div>

          {/* ✅ Responsive quick fix (không cần file css) */}
          <style>{`
            @media (max-width: 900px) {
              .combo-grid-2col {
                grid-template-columns: 1fr !important;
              }
            }
          `}</style>
        </form>
      </div>
    </AdminLayout>
  );
};

export default AdminComboCreatePage;
