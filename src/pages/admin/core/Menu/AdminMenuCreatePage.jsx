// src/pages/admin/core/AdminMenuCreatePage.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../../../components/admin/AdminLayout";
import { apiClient } from "../../../../api/client"; // axios instance có token

const AdminMenuCreatePage = () => {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState("active"); // active = đang bán, inactive = ngừng bán
  const [description, setDescription] = useState("");

  const [isFeatured, setIsFeatured] = useState(false); // 👈 món nổi bật

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // load danh mục từ API /categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await apiClient.get("/categories");
        setCategories(res.data.data || res.data || []);
      } catch (err) {
        console.error("Lỗi load /categories:", err);
        // fallback nếu API chết
        /* setCategories([
          { id: 1, name: "Burger" },
          { id: 2, name: "Gà rán" },
          { id: 3, name: "Đồ uống" },
          { id: 4, name: "Combo" },
        ]); */
      }
    };

    fetchCategories();
  }, []);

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

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      // gửi xuống dưới dạng số, nhưng FormData luôn là string -> PHP đọc được numeric
      formData.append("category_id", String(categoryId));
      formData.append("price", String(priceNumber));
      formData.append("status", status);
      formData.append("description", description);
      formData.append("is_featured", isFeatured ? "1" : "0");

      if (imageFile) {
        formData.append("image", imageFile); // 👈 PHP nhận $_FILES['image']
      }

      await apiClient.post("/products", formData, {
        // KHÔNG set Content-Type, để axios tự set multipart/form-data
      });

      setSuccessMsg("Thêm món mới thành công!");
      setTimeout(() => {
        navigate("/admin/menu");
      }, 800);
    } catch (err) {
      console.error(err);
      const apiError =
        err?.response?.data?.error ||
        (err?.response?.status === 401
          ? "Bạn không có quyền thêm món. Vui lòng đăng nhập lại."
          : "Có lỗi khi lưu món ăn. Vui lòng thử lại.");
      setErrorMsg(apiError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout
      title="Thêm món ăn mới"
      subtitle="Nhập thông tin chi tiết cho món ăn trong thực đơn"
    >
      <div className="admin-card">
        <form className="admin-form" onSubmit={handleSubmit}>
          {errorMsg && (
            <div className="alert alert-error" style={{ marginBottom: 16 }}>
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="alert alert-success" style={{ marginBottom: 16 }}>
              {successMsg}
            </div>
          )}

          <div className="form-row">
            <label htmlFor="name">Tên món *</label>
            <input
              id="name"
              type="text"
              placeholder="Ví dụ: Burger Bò Phô Mai"
              value={name}
              onChange={(e) => setName(e.target.value)}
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
              placeholder="Ví dụ: 79000"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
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
            <label>Món nổi bật</label>
            <div>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                Hiển thị nổi bật (ví dụ: trang chủ, combo gợi ý)
              </label>
            </div>
          </div>

          <div className="form-row">
            <label htmlFor="thumbnail">Ảnh món (file)</label>
            <div>
              <input
                id="thumbnail"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />
              {imagePreview && (
                <div style={{ marginTop: 12 }}>
                  <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 4 }}>
                    Xem trước:
                  </div>
                  <img
                    src={imagePreview}
                    alt="preview"
                    style={{
                      maxWidth: 180,
                      borderRadius: 10,
                      border: "1px solid rgba(255,255,255,0.15)",
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="form-row">
            <label htmlFor="desc">Mô tả</label>
            <textarea
              id="desc"
              rows="3"
              placeholder="Mô tả ngắn về món ăn, nguyên liệu, ghi chú..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate("/admin/menu")}
            >
              Huỷ
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ marginLeft: 12 }}
            >
              {loading ? "Đang lưu..." : "Lưu món mới"}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
};

export default AdminMenuCreatePage;
