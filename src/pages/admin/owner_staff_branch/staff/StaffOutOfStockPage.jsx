// src/pages/admin/owner_staff_branch/staff/StaffOutOfStockPage.jsx
import React, { useEffect, useMemo, useState } from "react";
import O_S_BLayout from "../../../../components/admin/owner_staff_branch/O_S_BLayout";
import StaffToggleRow from "../../../../components/admin/owner_staff_branch/staff/StaffToggleRow";

// ✅ dùng service để tránh lỗi Forbidden do gọi sai route/quyền
import { productService } from "../../../../api/services/productService";

const PAGE_SIZE = 6;

const resolveThumb = (thumb) => {
  if (!thumb) return null;
  if (thumb.startsWith("http://") || thumb.startsWith("https://")) return thumb;
  // backend có thể trả "/storage/..." hoặc "storage/..."
  const base = productService.getBaseURL?.() || "";
  if (!base) return thumb; // fallback
  if (thumb.startsWith("/")) return `${base}${thumb}`;
  return `${base}/${thumb}`;
};

const StaffOutOfStockPage = () => {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      // ✅ service tự chọn endpoint phù hợp cho STAFF (tránh 403)
      const list = await productService.listForStaff();

      setDishes(
        (Array.isArray(list) ? list : []).map((p) => ({
          id: p.id,
          name: p.name,
          category: p.category?.name || p.category_name || "-",
          status: p.status || "active",
          isOff: String(p.status || "").toLowerCase() === "out_of_stock",
          thumb: resolveThumb(p.thumb || p.image || null),
        }))
      );
    } catch (e) {
      setError(e?.response?.data?.message || e.message || "Load menu thất bại");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // ✅ Toggle thật: gọi service update status (route đúng + quyền đúng)
  const toggleDish = async (dishId, nextOff) => {
    const nextStatus = nextOff ? "out_of_stock" : "active";

    // optimistic UI
    setDishes((prev) =>
      prev.map((d) =>
        d.id === dishId ? { ...d, isOff: nextOff, status: nextStatus } : d
      )
    );

    try {
      await productService.updateStatusForStaff(dishId, nextStatus);
    } catch (e) {
      // rollback
      setDishes((prev) =>
        prev.map((d) =>
          d.id === dishId
            ? {
                ...d,
                isOff: !nextOff,
                status: !nextOff ? "out_of_stock" : "active",
              }
            : d
        )
      );

      alert(
        e?.response?.data?.message ||
          e.message ||
          "Không cập nhật được trạng thái món."
      );
    }
  };

  // Search
  const filtered = useMemo(() => {
    const kw = searchTerm.trim().toLowerCase();
    if (!kw) return dishes;
    return dishes.filter((d) => {
      return (
        (d.name || "").toLowerCase().includes(kw) ||
        (d.category || "").toLowerCase().includes(kw) ||
        String(d.id || "").includes(kw)
      );
    });
  }, [dishes, searchTerm]);

  // Pagination
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, pageCount);

  useEffect(() => {
    if (currentPage > pageCount) setCurrentPage(pageCount);
  }, [pageCount, currentPage]);

  const paged = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  const onSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  return (
    <O_S_BLayout title='Đánh dấu món "Tạm thời hết"'>
      <div className="admin-card">
        <div className="staff-outofstock-toolbar">
          <div className="staff-outofstock-info">
            <h2>Danh sách món</h2>
            <p className="admin-card-sub">
              Gạt <strong>Đang bán / Tạm hết</strong> để cập nhật trạng thái.
              Dữ liệu lấy từ API <strong>/products</strong>.
            </p>
          </div>

          <div className="staff-outofstock-search">
            <input
              type="text"
              placeholder="Tìm món theo tên, danh mục, ID..."
              value={searchTerm}
              onChange={onSearch}
            />
          </div>
        </div>

        {loading && <p>Đang tải...</p>}
        {!!error && !loading && <p style={{ color: "crimson" }}>{error}</p>}

        {!loading && !error && (
          <>
            <div className="staff-outofstock-grid">
              {paged.map((dish) => (
                <div
                  key={dish.id}
                  className={
                    "admin-card staff-outofstock-card" +
                    (dish.isOff ? " staff-outofstock-card-off" : "")
                  }
                >
                  <div className="staff-card-inner">
                    <div className="staff-dish-thumb">
                      {dish.thumb ? (
                        <img src={dish.thumb} alt={dish.name} />
                      ) : (
                        <div className="staff-thumb-placeholder">No image</div>
                      )}

                      {dish.isOff && (
                        <span className="stock-badge">Tạm hết</span>
                      )}
                    </div>

                    <div className="staff-card-body">
                      <h3>{dish.name}</h3>
                      <p className="admin-card-sub">
                        Danh mục: <strong>{dish.category}</strong>
                      </p>

                      <StaffToggleRow
                        isOff={dish.isOff}
                        onToggle={() => toggleDish(dish.id, !dish.isOff)}
                      />
                    </div>
                  </div>
                </div>
              ))}

              {paged.length === 0 && (
                <p className="menu-cart-empty" style={{ gridColumn: "1 / -1" }}>
                  Không tìm thấy món phù hợp với từ khoá “{searchTerm}”.
                </p>
              )}
            </div>

            <div className="menu-pagination menu-pagination-staff">
              <span className="menu-page-label">
                Trang {safePage}/{pageCount}
              </span>

              <div className="staff-page-buttons">
                {Array.from({ length: pageCount }, (_, idx) => {
                  const p = idx + 1;
                  return (
                    <button
                      key={p}
                      type="button"
                      className={
                        "menu-page-number" + (p === safePage ? " active" : "")
                      }
                      onClick={() => setCurrentPage(p)}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </O_S_BLayout>
  );
};

export default StaffOutOfStockPage;
