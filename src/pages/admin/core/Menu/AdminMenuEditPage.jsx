// src/pages/admin/core/AdminMenuEditPage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminLayout from "../../../../components/admin/AdminLayout";
import { apiClient } from "../../../../api/client";

const AdminMenuEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState("active"); // active | inactive | hidden
  const [description, setDescription] = useState("");

  const [thumb, setThumb] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const API_BASE =
    (apiClient.defaults && apiClient.defaults.baseURL) || "";

  // Load danh mục
  const fetchCategories = async () => {
    try {
      const res = await apiClient.get("/categories");
      setCategories(res.data.data || res.data || []);
    } catch (err) {
      // fallback demo
      setCategories([
        { id: 1, name: "Burger" },
        { id: 2, name: "Gà rán" },
        { id: 3, name: "Đồ uống" },
        { id: 4, name: "Combo" },
      ]);
    }
  };

  // Load chi tiết sản phẩm
  const fetchProduct = async () => {
    const res = await apiClient.get(`/products/${id}`);
    const p = res.data.data || res.data;

    setName(p.name || "");
    setCategoryId(p.category_id || "");
    setPrice(p.price != null ? String(p.price) : "");
    setStatus(p.status || "active");
    setDescription(p.description || "");
    setThumb(p.thumb || "");
    setImagePreview(""); // reset preview, dùng ảnh DB
    setImageFile(null);
  };

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        setLoading(true);
        setErrorMsg("");

        await fetchCategories();
        await fetchProduct();
      } catch (err) {
        console.error("Lỗi load dữ liệu Edit:", err);
        if (isMounted) {
          setErrorMsg("Không tải được dữ liệu món ăn. Vui lòng thử lại.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setImageFile(null);
      setImagePreview("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      setErrorMsg("Vui lòng chọn file hình ảnh hợp lệ (jpg, png, ...)");
      return;
    }

    setErrorMsg("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!name || !categoryId || !price) {
      setErrorMsg("Vui lòng nhập đầy đủ Tên món, Danh mục và Giá.");
      return;
    }

    const priceNumber = Number(price);
    if (Number.isNaN(priceNumber) || priceNumber <= 0) {
      setErrorMsg("Giá phải là số dương.");
      return;
    }

    setSaving(true);
    try {
      // Dùng multipart/form-data + _method=PUT
      const formData = new FormData();
      formData.append("name", name);
      formData.append("category_id", categoryId);
      formData.append("price", priceNumber);
      formData.append("status", status);
      formData.append("description", description ?? "");
      formData.append("_method", "PUT"); // cho router hiểu là PUT

      if (imageFile) {
        formData.append("image", imageFile);
      }

      await apiClient.post(`/products/${id}`, formData, {
        // KHÔNG set Content-Type, để axios tự set multipart
      });

      setSuccessMsg("Cập nhật món ăn thành công!");
      setTimeout(() => {
        navigate("/admin/menu");
      }, 800);
    } catch (err) {
      console.error("Lỗi cập nhật sản phẩm:", err);
      setErrorMsg(
        err?.response?.data?.error ||
          "Có lỗi khi cập nhật món ăn. Vui lòng thử lại."
      );
    } finally {
      setSaving(false);
    }
  };

  const formatPrice = (value) => {
    if (value == null) return "-";
    try {
      return (
        Number(value).toLocaleString("vi-VN", {
          maximumFractionDigits: 0,
        }) + "đ"
      );
    } catch {
      return value + "đ";
    }
  };

  const currentImageSrc =
    imagePreview ||
    (thumb
      ? thumb.startsWith("http")
        ? thumb
        : `${API_BASE}${thumb}`
      : "");

  return (
    <AdminLayout
      title={`Sửa món ăn #${id}`}
      subtitle="Chỉnh sửa thông tin chi tiết của món ăn trong thực đơn"
    >
      <div className="admin-card">
        {loading ? (
          <p>Đang tải dữ liệu...</p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "260px 1fr",
              gridGap: 24,
            }}
          >
            {/* Cột xem ảnh & upload ảnh */}
            <div>
              <div
                style={{
                  borderRadius: 16,
                  background: "#14141f",
                  padding: 16,
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <div style={{ marginBottom: 12, fontSize: 13, opacity: 0.9 }}>
                  Ảnh món (hiện tại / xem trước ảnh mới)
                </div>
                {currentImageSrc ? (
                  <img
                    src={currentImageSrc}
                    alt={name}
                    style={{
                      width: "100%",
                      borderRadius: 12,
                      objectFit: "cover",
                      border: "1px solid rgba(255,255,255,0.12)",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "100%",
                      aspectRatio: "4/3",
                      borderRadius: 12,
                      background: "#2b2b3d",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 13,
                      opacity: 0.7,
                    }}
                  >
                    Chưa có ảnh món
                  </div>
                )}

                <div style={{ marginTop: 12 }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                  <div
                    style={{
                      marginTop: 8,
                      fontSize: 12,
                      opacity: 0.7,
                      fontStyle: "italic",
                    }}
                  >
                    Chọn ảnh mới để thay thế. Sau khi lưu, ảnh cũ sẽ được xoá
                    khỏi thư mục uploads.
                  </div>
                </div>

                <div style={{ marginTop: 12, fontSize: 13, opacity: 0.8 }}>
                  ID: <strong>{id}</strong>
                  <br />
                  Giá hiện tại: <strong>{formatPrice(price)}</strong>
                </div>
              </div>
            </div>

            {/* Form chỉnh sửa */}
            <form className="admin-form" onSubmit={handleSubmit}>
              {errorMsg && (
                <div className="alert alert-error" style={{ marginBottom: 16 }}>
                  {errorMsg}
                </div>
              )}
              {successMsg && (
                <div
                  className="alert alert-success"
                  style={{ marginBottom: 16 }}
                >
                  {successMsg}
                </div>
              )}

              <div className="form-row">
                <label htmlFor="name">Tên món *</label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nhập tên món..."
                />
              </div>

              <div className="form-row">
                <label htmlFor="category">Danh mục *</label>
                <select
                  id="category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                >
                  <option value="">-- Chọn danh mục --</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <label htmlFor="price">Giá bán (VNĐ) *</label>
                <input
                  id="price"
                  type="number"
                  min="0"
                  step="1000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Ví dụ: 79000"
                />
              </div>

              <div className="form-row">
                <label>Trạng thái</label>
                <div className="radio-group">
                  <label>
                    <input
                      type="radio"
                      name="status"
                      value="active"
                      checked={status === "active"}
                      onChange={() => setStatus("active")}
                    />{" "}
                    Đang bán
                  </label>
                  <label style={{ marginLeft: 16 }}>
                    <input
                      type="radio"
                      name="status"
                      value="inactive"
                      checked={status === "inactive"}
                      onChange={() => setStatus("inactive")}
                    />{" "}
                    Ngừng bán
                  </label>
                </div>
              </div>

              <div className="form-row">
                <label htmlFor="desc">Mô tả</label>
                <textarea
                  id="desc"
                  rows="3"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Mô tả ngắn về món ăn, nguyên liệu, ghi chú..."
                />
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => navigate("/admin/menu")}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={saving}
                  style={{ marginLeft: 12 }}
                >
                  {saving ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminMenuEditPage;
