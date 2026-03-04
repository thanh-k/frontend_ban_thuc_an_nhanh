import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import ProductCard from "../../components/client/menu/ProductCard";
import { apiClient } from "../../api/client";

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

const SearchPage = () => {
  const q = useQuery().get("q")?.trim() || "";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let alive = true;

    const run = async () => {
      try {
        setLoading(true);
        setErr("");

        // ✅ API /products của bạn đang trả mảng items
        const res = await apiClient.get("/products");
        const list = res.data?.data || res.data || [];

        if (!alive) return;
        setProducts(Array.isArray(list) ? list : []);
      } catch (e) {
        if (!alive) return;
        setErr(e?.response?.data?.message || e.message || "Không tải được sản phẩm.");
      } finally {
        if (alive) setLoading(false);
      }
    };

    run();
    return () => {
      alive = false;
    };
  }, []);

  const normalized = q.toLowerCase();

  const filtered = useMemo(() => {
    if (!normalized) return products;
    return products.filter((p) => {
      const name = String(p.name || "").toLowerCase();
      const cat = String(p.category_name || p.category?.name || "").toLowerCase();
      const desc = String(p.description || "").toLowerCase();
      return (
        name.includes(normalized) ||
        cat.includes(normalized) ||
        desc.includes(normalized) ||
        String(p.id || "").includes(normalized)
      );
    });
  }, [products, normalized]);

  return (
    <div className="container" style={{ padding: "24px 0" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
        <h1 style={{ margin: 0 }}>Kết quả tìm kiếm</h1>
        <div style={{ opacity: 0.7 }}>
          Từ khoá: <strong>{q || "—"}</strong>
        </div>
      </div>

      <div style={{ marginTop: 8, opacity: 0.75 }}>
        <Link to="/kiosk">← Quay lại thực đơn</Link>
      </div>

      {loading && <p style={{ marginTop: 16 }}>Đang tải món…</p>}
      {err && !loading && <p style={{ marginTop: 16, color: "crimson" }}>{err}</p>}

      {!loading && !err && (
        <>
          <p style={{ marginTop: 16, opacity: 0.75 }}>
            Tìm thấy <strong>{filtered.length}</strong> món
          </p>

          {filtered.length === 0 ? (
            <div style={{ padding: 16, border: "1px solid #eee", borderRadius: 12 }}>
              Không có món nào khớp. Thử gõ từ khoá khác (ví dụ: “burger”, “coca”, “combo”…).
            </div>
          ) : (
            <div className="menu-grid" style={{ marginTop: 12 }}>
              {filtered.map((p) => (
                <ProductCard
                  key={p.id}
                  // ✅ truyền item luôn để ProductCard tự map
                  item={{
                    id: p.id,
                    name: p.name,
                    description: p.description,
                    price: p.price,
                    category_name: p.category_name || p.category?.name,
                    thumb: p.thumb,
                    status: p.status, // ✅ để hiển thị "Tạm hết"
                    is_featured: p.is_featured,
                  }}
                  layout="vertical"
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SearchPage;
