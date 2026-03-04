// src/pages/admin/branch/BranchPromotionsPage.jsx
import React, { useEffect, useMemo, useState } from "react";
import O_S_BLayout from "../../../../components/admin/owner_staff_branch/O_S_BLayout";
import { apiClient } from "../../../../api/client";

const PAGE_SIZE = 5;

const statusLabel = (s) =>
  s === "active" ? "Đang kích hoạt" : "Tạm tắt";

const BranchPromotionsPage = () => {
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [savingId, setSavingId] = useState(null);

  const fetchPromotions = async () => {
    try {
      setLoading(true);
      setError("");

      // ✅ ưu tiên coupons, fallback promotions
      let res;
      try {
        res = await apiClient.get("/coupons");
      } catch (e) {
        res = await apiClient.get("/promotions");
      }

      const items = res.data?.data || res.data || [];
      setPromotions(Array.isArray(items) ? items : []);
    } catch (e) {
      setError(e?.response?.data?.message || e.message || "Load ưu đãi thất bại");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPromotions();
  }, []);

  // reset page khi search
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const filtered = useMemo(() => {
    const kw = searchTerm.trim().toLowerCase();
    if (!kw) return promotions;

    return promotions.filter((p) => {
      const name = (p.name || p.code || "").toLowerCase();
      const apply = (p.apply_to || "").toLowerCase();
      return name.includes(kw) || apply.includes(kw);
    });
  }, [promotions, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const visibleItems = filtered.slice(startIndex, startIndex + PAGE_SIZE);

  const toggleStatus = async (promo) => {
    try {
      setSavingId(promo.id);

      const newStatus = promo.status === "active" ? "inactive" : "active";

      // ✅ ưu tiên branch toggle, fallback coupon update
      try {
        await apiClient.put(`/branch/coupons/${promo.id}`, {
          status: newStatus,
        });
      } catch (e) {
        await apiClient.put(`/coupons/${promo.id}`, {
          status: newStatus,
        });
      }

      setPromotions((prev) =>
        prev.map((p) =>
          p.id === promo.id ? { ...p, status: newStatus } : p
        )
      );
    } catch (e) {
      alert("Không thể cập nhật trạng thái ưu đãi");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <O_S_BLayout title="Ưu đãi chi nhánh">
      <div className="admin-card">
        <div className="admin-card-title-row">
          <h2 style={{ margin: 0 }}>Danh sách mã giảm giá</h2>
          <div style={{ marginLeft: "auto" }} className="admin-muted">
            Tổng: {filtered.length}
          </div>
        </div>

        {/* SEARCH */}
        <div className="admin-toolbar" style={{ marginTop: 12 }}>
          <input
            className="admin-input admin-search-input"
            placeholder="Tìm theo tên hoặc phạm vi áp dụng..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button
            className="btn-ghost"
            type="button"
            onClick={() => setSearchTerm("")}
          >
            Reset
          </button>
        </div>

        {loading && <p style={{ marginTop: 12 }}>Đang tải ưu đãi...</p>}
        {error && !loading && (
          <p className="admin-error-text" style={{ marginTop: 12 }}>
            {error}
          </p>
        )}

        {!loading && !error && filtered.length === 0 && (
          <p style={{ marginTop: 12 }}>Không có mã giảm giá phù hợp.</p>
        )}

        {!loading && !error && filtered.length > 0 && (
          <>
            <table className="admin-table" style={{ marginTop: 12 }}>
              <thead>
                <tr>
                  <th>Tên / Mã ưu đãi</th>
                  <th>Áp dụng</th>
                  <th>Thời gian</th>
                  <th>Trạng thái tại chi nhánh</th>
                </tr>
              </thead>
              <tbody>
                {visibleItems.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>
                      {p.name || p.code || `#${p.id}`}
                    </td>
                    <td>{p.apply_to || "Tất cả chi nhánh"}</td>
                    <td>
                      {p.start_date && p.end_date
                        ? `${p.start_date} – ${p.end_date}`
                        : "-"}
                    </td>
                    <td>
                      <button
                        className={`admin-badge ${
                          p.status === "active" ? "success" : "warning"
                        }`}
                        disabled={savingId === p.id}
                        onClick={() => toggleStatus(p)}
                        style={{ cursor: "pointer" }}
                      >
                        {statusLabel(p.status)}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* PAGINATION */}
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
        }
        .admin-badge{
          border: none;
        }
      `}</style>
    </O_S_BLayout>
  );
};

export default BranchPromotionsPage;
