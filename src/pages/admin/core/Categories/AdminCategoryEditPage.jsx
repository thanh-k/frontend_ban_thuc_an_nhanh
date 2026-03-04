// src/pages/admin/core/AdminCategoryEditPage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminLayout from "../../../../components/admin/AdminLayout";
import { apiClient } from "../../../../api/client";

const AdminCategoryEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [displayOrder, setDisplayOrder] = useState(1);
  const [isActive, setIsActive] = useState(true);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const fetchCategory = async () => {
    const res = await apiClient.get(`/categories/${id}`);
    const cat = res.data.data || res.data;

    setName(cat.name || "");
    setSlug(cat.slug || "");
    setDisplayOrder(cat.display_order != null ? cat.display_order : 1);
    setIsActive(Number(cat.is_active) === 1);
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        setErrorMsg("");
        await fetchCategory();
      } catch (err) {
        console.error("Lỗi load category:", err);
        if (mounted) {
          setErrorMsg("Không tải được thông tin danh mục. Vui lòng thử lại.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!name.trim()) {
      setErrorMsg("Vui lòng nhập tên danh mục.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        slug: slug.trim() || undefined,
        display_order: Number(displayOrder) || 1,
        is_active: isActive ? 1 : 0,
      };

      await apiClient.put(`/categories/${id}`, payload);
      setSuccessMsg("Cập nhật danh mục thành công!");

      setTimeout(() => {
        navigate("/admin/categories");
      }, 800);
    } catch (err) {
      console.error("Lỗi cập nhật danh mục:", err);
      setErrorMsg(
        err?.response?.data?.error ||
          "Có lỗi khi cập nhật danh mục. Vui lòng thử lại."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title={`Sửa danh mục #${id}`}
      subtitle="Chỉnh sửa thông tin nhóm món ăn"
    >
      <div className="admin-card">
        {loading ? (
          <p>Đang tải dữ liệu...</p>
        ) : (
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
              <label htmlFor="name">Tên danh mục *</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="form-row">
              <label htmlFor="slug">
                Mã danh mục (slug){" "}
                <span style={{ opacity: 0.7, fontSize: 12 }}>
                  (không dấu, không khoảng trắng)
                </span>
              </label>
              <input
                id="slug"
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
              />
            </div>

            <div className="form-row">
              <label htmlFor="order">Thứ tự hiển thị</label>
              <input
                id="order"
                type="number"
                min="1"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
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
                    checked={isActive}
                    onChange={() => setIsActive(true)}
                  />{" "}
                  Đang sử dụng
                </label>
                <label style={{ marginLeft: 16 }}>
                  <input
                    type="radio"
                    name="status"
                    value="hidden"
                    checked={!isActive}
                    onChange={() => setIsActive(false)}
                  />{" "}
                  Đang ẩn
                </label>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigate("/admin/categories")}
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
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminCategoryEditPage;
