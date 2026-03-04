// src/pages/admin/branch/BranchMenuPage.jsx
import React, { useEffect, useMemo, useState } from "react";
import O_S_BLayout from "../../../../components/admin/owner_staff_branch/O_S_BLayout";
import { apiClient } from "../../../../api/client";

const formatMoney = (n) =>
  (Number(n) || 0).toLocaleString("vi-VN", { maximumFractionDigits: 0 }) + "đ";

const statusLabel = (statusRaw) => {
  const s = String(statusRaw || "active");
  if (s === "out_of_stock" || s === "oos" || s === "sold_out") return "Hết hàng";
  if (s === "inactive" || s === "paused" || s === "disabled") return "Tạm ngừng bán";
  return "Đang bán";
};

const BranchMenuPage = () => {
  const PAGE_SIZE = 5;

  const [products, setProducts] = useState([]); // full list
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [savingId, setSavingId] = useState(null);

  const fetchAll = async () => {
    try {
      setLoading(true);
      setError("");

      // ✅ ưu tiên branch menu, fallback products
      let res;
      try {
        res = await apiClient.get("/branch/menu");
      } catch (e) {
        res = await apiClient.get("/products");
      }

      const items = res.data?.data || res.data || [];
      setProducts(Array.isArray(items) ? items : []);
    } catch (e) {
      setError(e?.response?.data?.message || e.message || "Load menu thất bại");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  // Khi gõ tìm kiếm -> về trang 1
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Filter local giống AdminMenusPage
  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    if (!normalizedSearch) return products;

    return products.filter((p) => {
      const name = (p.name || p.title || "").toLowerCase();
      const cat = (
        p.category?.name ||
        p.category_name ||
        String(p.category_id || "")
      ).toLowerCase();
      const idStr = String(p.id || "");
      return (
        name.includes(normalizedSearch) ||
        cat.includes(normalizedSearch) ||
        idStr.includes(normalizedSearch)
      );
    });
  }, [products, normalizedSearch]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));

  // Nếu đang ở trang > totalPages (sau filter/update) -> kéo về trang cuối
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const visibleProducts = filteredProducts.slice(startIndex, startIndex + PAGE_SIZE);

  const updateStatus = async (productId, newStatus) => {
    try {
      setSavingId(productId);

      // ✅ ưu tiên branch update status, fallback products
      try {
        await apiClient.put(`/branch/menu/${productId}`, { status: newStatus });
      } catch (e) {
        await apiClient.put(`/products/${productId}`, { status: newStatus });
      }

      // update local
      setProducts((prev) =>
        prev.map((it) => (it.id === productId ? { ...it, status: newStatus } : it))
      );
    } catch (e) {
      alert(e?.response?.data?.message || e.message || "Cập nhật thất bại");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <O_S_BLayout title="Thực đơn chi nhánh">
      <div className="admin-card">
        <div className="admin-card-title-row" style={{ alignItems: "center" }}>
          <h2 style={{ margin: 0 }}>Danh sách món ăn – Chi nhánh</h2>
          <div style={{ marginLeft: "auto" }} className="admin-muted">
            Tổng: {filteredProducts.length}
          </div>
        </div>

        {/* SEARCH (nền trắng giữ viền) */}
        <div className="admin-toolbar" style={{ marginTop: 12 }}>
          <input
            className="admin-input admin-search-input"
            placeholder="Tìm theo tên món..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button className="btn-ghost" type="button" onClick={() => setSearchTerm("")}>
            Reset
          </button>
        </div>

        {loading && <p style={{ marginTop: 12 }}>Đang tải danh sách món ăn...</p>}
        {error && !loading && (
          <p className="admin-error-text" style={{ marginTop: 12 }}>
            {error}
          </p>
        )}

        {!loading && !error && filteredProducts.length === 0 && (
          <p style={{ marginTop: 12 }}>Không tìm thấy món ăn nào phù hợp.</p>
        )}

        {!loading && !error && filteredProducts.length > 0 && (
          <>
            <table className="admin-table" style={{ marginTop: 12 }}>
              <thead>
                <tr>
                  <th style={{ width: "40%" }}>Món</th>
                  <th style={{ width: "20%" }}>Danh mục</th>
                  <th style={{ width: "15%", textAlign: "right" }}>Giá</th>
                  <th style={{ width: "25%" }}>Trạng thái</th>
                </tr>
              </thead>

              <tbody>
                {visibleProducts.map((p) => {
                  const status = String(
                    p.status || p.sale_status || p.branch_status || "active"
                  );

                  const categoryText =
                    p.category?.name ||
                    p.category_name ||
                    (p.category_id ? `#${p.category_id}` : "-");

                  return (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 600 }}>{p.name || p.title || `#${p.id}`}</td>
                      <td>{categoryText}</td>
                      <td style={{ textAlign: "right" }}>{formatMoney(p.price)}</td>
                      <td>
                        <div className="status-cell">
                          <select
                            className="admin-select status-select"
                            value={status}
                            disabled={savingId === p.id}
                            onChange={(e) => updateStatus(p.id, e.target.value)}
                          >
                            <option value="active">Đang bán</option>
                            <option value="out_of_stock">Hết hàng</option>
                            <option value="inactive">Tạm ngừng bán</option>
                          </select>

                          <span className="status-pill">{statusLabel(status)}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Pagination kiểu AdminMenusPage */}
            <div className="admin-pagination" style={{ marginTop: 12 }}>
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
          </>
        )}
      </div>

      <style>{`
        .admin-search-input{
          background:#fff !important;
          color: inherit;
        }
        .status-cell{
          display:flex;
          align-items:center;
          gap: 10px;
        }
        .status-select{
          min-width: 170px;
          background:#fff;
        }
        .status-pill{
          font-size: 12px;
          padding: 6px 10px;
          border-radius: 999px;
          border: 1px solid rgba(0,0,0,.08);
          background: rgba(255,255,255,.7);
          white-space: nowrap;
        }
      `}</style>
    </O_S_BLayout>
  );
};

export default BranchMenuPage;
