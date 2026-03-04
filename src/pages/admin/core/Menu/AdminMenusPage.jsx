// src/pages/admin/core/AdminMenusPage.jsx
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminLayout from "../../../../components/admin/AdminLayout";
import { apiClient } from "../../../../api/client";

const AdminMenusPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // thông báo info (vd: xoá thành công)
  const [infoMsg, setInfoMsg] = useState("");

  const navigate = useNavigate();

  const API_BASE = (apiClient.defaults && apiClient.defaults.baseURL) || "";
  const PAGE_SIZE = 5;

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await apiClient.get("/products");
      const items = res.data?.data || res.data || [];
      setProducts(Array.isArray(items) ? items : []);
    } catch (err) {
      console.error("Lỗi load /products:", err);
      setError("Không tải được danh sách món ăn. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Khi gõ tìm kiếm thì luôn quay về trang 1
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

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

  // Lọc theo tìm kiếm
  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredProducts = normalizedSearch
    ? products.filter((p) => {
        const name = (p.name || "").toLowerCase();
        const cat = (p.category_name || "").toLowerCase();
        const idStr = String(p.id || "");
        return (
          name.includes(normalizedSearch) ||
          cat.includes(normalizedSearch) ||
          idStr.includes(normalizedSearch)
        );
      })
    : products;

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));

  // Nếu đang ở trang > totalPages (sau khi xóa / filter), kéo về trang cuối
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const visibleProducts = filteredProducts.slice(startIndex, startIndex + PAGE_SIZE);

  // Xoá sản phẩm
  const handleDelete = async (product, e) => {
    e.stopPropagation(); // không trigger chọn dòng
    setInfoMsg("");

    const ok = window.confirm(`Bạn có chắc chắn muốn xóa món "${product.name}" khỏi hệ thống không?`);
    if (!ok) return;

    try {
      await apiClient.delete(`/products/${product.id}`);

      setProducts((prev) => prev.filter((p) => p.id !== product.id));

      if (selectedProduct && selectedProduct.id === product.id) {
        setSelectedProduct(null);
      }

      setInfoMsg(`Đã xóa món "${product.name}" thành công.`);
      setTimeout(() => setInfoMsg(""), 3000);
    } catch (err) {
      console.error("Lỗi xoá món:", err);
      alert("Không thể xóa món. Vui lòng thử lại.");
    }
  };

  // Nút sửa
  const handleEditClick = (product, e) => {
    e.stopPropagation();
    navigate(`/admin/menu/${product.id}/edit`);
  };

  // Click dòng: xem chi tiết
  const handleRowClick = (product) => {
    setSelectedProduct(product);
  };

  return (
    <AdminLayout title="Quản lý thực đơn">
      <div className="admin-card">
        <div className="admin-card-header">
          <Link to="/admin/menu/create" className="btn-primary">
            + Thêm món mới
          </Link>
          <button className="btn-ghost" style={{ marginLeft: 8 }}>
            Đồng bộ thực đơn cho chi nhánh
          </button>
        </div>

        {/* Thông báo */}
        {infoMsg && (
          <div className="alert alert-success" style={{ marginTop: 12, marginBottom: 4 }}>
            {infoMsg}
          </div>
        )}

        {/* Thanh tìm kiếm */}
        <div className="admin-filter-bar">
          <div className="admin-filter-hint">Tìm kiếm theo ID, tên món, danh mục:</div>

          <input
            type="text"
            className="admin-filter-input"
            placeholder="Nhập để tìm..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading && <p>Đang tải danh sách món ăn...</p>}

        {error && !loading && <p className="admin-error-text">{error}</p>}

        {!loading && !error && filteredProducts.length === 0 && (
          <p style={{ marginTop: 12 }}>Không tìm thấy món ăn nào phù hợp.</p>
        )}

        {!loading && !error && filteredProducts.length > 0 && (
          <>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Ảnh</th>
                  <th>Món</th>
                  <th>Danh mục</th>
                  <th>Giá</th>
                  <th>Trạng thái</th>
                  <th style={{ textAlign: "right" }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {visibleProducts.map((p) => (
                  <tr key={p.id} onClick={() => handleRowClick(p)} style={{ cursor: "pointer" }}>
                    <td>{p.id}</td>

                    <td>
                      {p.thumb ? (
                        <img
                          src={p.thumb.startsWith("http") ? p.thumb : `${API_BASE}${p.thumb}`}
                          alt={p.name}
                          className="admin-thumb"
                        />
                      ) : (
                        <div className="admin-thumb-placeholder">Không có ảnh</div>
                      )}
                    </td>

                    <td>
                      {p.name}
                      {p.is_featured ? <span className="admin-pill-featured">Nổi bật</span> : null}
                    </td>

                    <td>{p.category_name || "-"}</td>
                    <td>{formatPrice(p.price)}</td>

                    <td>
                      {p.status === "active" && <span className="badge badge-success">Đang bán</span>}
                      {p.status === "inactive" && (
                        <span className="badge badge-muted">Ngừng bán</span>
                      )}
                      {p.status !== "active" && p.status !== "inactive" && (
                        <span className="badge badge-muted">{p.status}</span>
                      )}
                    </td>

                    <td style={{ textAlign: "right" }}>
                      <button className="btn-ghost" style={{ marginRight: 8 }} onClick={(e) => handleEditClick(p, e)}>
                        Sửa
                      </button>
                      <button className="btn-ghost" onClick={(e) => handleDelete(p, e)}>
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="admin-pagination">
              <span className="page-label">Trang</span>

              {Array.from({ length: totalPages }, (_, idx) => {
                const page = idx + 1;
                const isActive = page === safePage;

                return (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    disabled={isActive}
                    className={`page-btn ${isActive ? "is-active" : ""}`}
                  >
                    {page}
                  </button>
                );
              })}
            </div>

            {/* Chi tiết món ăn */}
            {selectedProduct && (
              <div className="menu-detail-panel">
                <div>
                  {selectedProduct.thumb ? (
                    <img
                      src={
                        selectedProduct.thumb.startsWith("http")
                          ? selectedProduct.thumb
                          : `${API_BASE}${selectedProduct.thumb}`
                      }
                      alt={selectedProduct.name}
                      className="menu-detail-image"
                    />
                  ) : (
                    <div className="menu-detail-image-placeholder">Không có ảnh món</div>
                  )}
                </div>

                <div>
                  <div className="menu-detail-top">
                    <div>
                      <h2 className="menu-detail-title">
                        {selectedProduct.name}
                        {selectedProduct.is_featured ? (
                          <span className="admin-pill-featured">Nổi bật</span>
                        ) : null}
                      </h2>

                      <div className="menu-detail-sub">
                        ID: <strong>{selectedProduct.id}</strong>
                      </div>
                      <div className="menu-detail-sub">
                        Danh mục: <strong>{selectedProduct.category_name || "-"}</strong>
                      </div>
                    </div>

                    <button className="btn-ghost" onClick={() => setSelectedProduct(null)}>
                      Đóng
                    </button>
                  </div>

                  <div className="menu-detail-meta">
                    <div>
                      Giá bán: <strong>{formatPrice(selectedProduct.price)}</strong>
                    </div>

                    <div>
                      Trạng thái:{" "}
                      {selectedProduct.status === "active" ? (
                        <span className="badge badge-success">Đang bán</span>
                      ) : selectedProduct.status === "inactive" ? (
                        <span className="badge badge-muted">Ngừng bán</span>
                      ) : (
                        <span className="badge badge-muted">{selectedProduct.status}</span>
                      )}
                    </div>
                  </div>

                  <div className="menu-detail-desc">
                    <div className="menu-detail-desc-label">Mô tả:</div>
                    <div
                      className={`menu-detail-desc-text ${
                        selectedProduct.description ? "" : "is-empty"
                      }`}
                    >
                      {selectedProduct.description || "Chưa có mô tả cho món ăn này."}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminMenusPage;
