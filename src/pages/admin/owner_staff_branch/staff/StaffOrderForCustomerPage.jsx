import React, { useEffect, useMemo, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import O_S_BLayout from "../../../../components/admin/owner_staff_branch/O_S_BLayout";
import ProductCard from "../../../../components/client/menu/ProductCard";
import "../../../../styles/menu.css";
import { useCart } from "../../../../components/client/context/CartContext";
import { apiClient } from "../../../../api/client";

const ITEMS_PER_PAGE = 6;

const formatMoney = (n) =>
  (Number(n) || 0).toLocaleString("vi-VN", { maximumFractionDigits: 0 }) + "đ";

const normalizeCat = (s) => (s || "").trim();
const normalizeText = (s) => (s || "").toLowerCase().trim();

const StaffOrderForCustomerPage = () => {
  const [activeCat, setActiveCat] = useState("Tất cả");
  const [page, setPage] = useState(1);

  const [products, setProducts] = useState([]);
  const [combos, setCombos] = useState([]); // ✅ Quản lý danh sách combos riêng
  const [cats, setCats] = useState(["Tất cả"]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [keyword, setKeyword] = useState("");

  const { items, subtotal, totalQuantity, updateItemQuantity, removeItem } =
    useCart();

  const API_BASE = (apiClient.defaults && apiClient.defaults.baseURL) || "";

  // ✅ Helper: load chi tiết món bên trong combo (giống MenuPage client)
  const enrichCombosWithItems = useCallback(async (comboList) => {
    const list = Array.isArray(comboList) ? comboList : [];
    if (list.length === 0) return [];

    const alreadyHasItems = list.some((c) => Array.isArray(c.items) && c.items.length > 0);
    if (alreadyHasItems) return list;

    const reqs = list.map((c) =>
      apiClient
        .get(`/combos/${c.id}`)
        .then((res) => ({ ok: true, id: c.id, data: res.data }))
        .catch(() => ({ ok: false, id: c.id, data: null }))
    );

    const results = await Promise.all(reqs);
    const itemsMap = new Map();
    results.forEach((r) => {
      if (!r.ok) return;
      const payload = r.data?.data || r.data || null;
      const its = payload?.items;
      if (Array.isArray(its)) itemsMap.set(r.id, its);
    });

    return list.map((c) => ({
      ...c,
      items: itemsMap.get(c.id) || [],
    }));
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      setError("");

      // ✅ Gọi đồng thời categories, products và combos
      const [catRes, prodRes, comboRes] = await Promise.all([
        apiClient.get("/categories"),
        apiClient.get("/products"),
        apiClient.get("/combos"),
      ]);

      const catData = catRes.data?.data || catRes.data || [];
      const prodData = prodRes.data?.data || prodRes.data || [];
      const comboDataRaw = comboRes.data?.data || comboRes.data || [];

      // 1. Xử lý Categories
      const activeCatsFromApi = (Array.isArray(catData) ? catData : []).filter(
        (c) => c && (c.is_active === 1 || c.is_active === true || c.is_active === undefined)
      );

      // 2. Xử lý Products
      const mappedProducts = (Array.isArray(prodData) ? prodData : [])
        .filter((p) => p && p.status !== "hidden")
        .map((p) => ({
          type: "product",
          id: p.id,
          name: p.name,
          desc: p.description || p.desc || "",
          price: p.price,
          priceText: formatMoney(p.price),
          cat_id: p.category_id,
          cat_name: p.category_name || p.category?.name || "Khác",
          status: p.status || "active",
          thumb: p.thumb ? (p.thumb.startsWith("http") ? p.thumb : `${API_BASE}${p.thumb}`) : null,
        }));

      // 3. Xử lý Combos (Enrich items)
      let usableCombos = (Array.isArray(comboDataRaw) ? comboDataRaw : []).filter(
        (c) => c && c.status !== "hidden"
      );
      usableCombos = await enrichCombosWithItems(usableCombos);

      const mappedCombos = usableCombos.map((c) => {
        const total = Number(c.total_price || 0);
        const discount = Number(c.discount_price || 0);
        const finalPrice = Math.max(0, total - discount);

        return {
          type: "combo",
          id: `combo-${c.id}`, // Để tránh trùng ID với sản phẩm lẻ
          raw_id: c.id,
          name: c.name,
          desc: discount > 0 ? `Tiết kiệm ${formatMoney(discount)}` : "",
          price: finalPrice,
          priceText: formatMoney(finalPrice),
          cat_id: c.category_id,
          cat_name: c.category_name || "Combo",
          status: c.status || "active",
          items: c.items || [], // Danh sách món lẻ trong combo
          thumb: c.thumb ? (c.thumb.startsWith("http") ? c.thumb : `${API_BASE}${c.thumb}`) : null,
        };
      });

      setProducts(mappedProducts);
      setCombos(mappedCombos);

      // Xây dựng danh sách category hiển thị
      const uniqCatNames = Array.from(new Set(activeCatsFromApi.map(c => c.name)));
      setCats(["Tất cả", ...uniqCatNames]);

    } catch (e) {
      setError("Không tải được thực đơn. Vui lòng kiểm tra API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [activeCat, keyword]);

  // ✅ Gộp Products và Combos để hiển thị
  const filteredItems = useMemo(() => {
    let combined = [...products, ...combos];

    if (activeCat !== "Tất cả") {
      combined = combined.filter((x) => normalizeCat(x.cat_name) === normalizeCat(activeCat));
    }

    const kw = normalizeText(keyword);
    if (kw) {
      combined = combined.filter((x) => {
        return normalizeText(x.name).includes(kw) || 
               normalizeText(x.cat_name).includes(kw) || 
               String(x.id).includes(kw);
      });
    }

    return combined;
  }, [products, combos, activeCat, keyword]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const startIndex = (page - 1) * ITEMS_PER_PAGE;
  const paginatedItems = filteredItems.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleQtyChange = (id, newQty) => {
    if (newQty < 1) return;
    updateItemQuantity(id, newQty);
  };

  return (
    <O_S_BLayout title="Đặt món giúp khách">
      <div className="admin-card">
        <div className="admin-card-title-row">
          <h2>Thực đơn tại quầy</h2>
          <Link to="/gio-hang" className="admin-cart-link">
            🛒 Giỏ hàng {totalQuantity > 0 ? `(${totalQuantity})` : ""}
          </Link>
        </div>

        <div className="menu-layout menu-layout-staff">
          <div className="menu-main">
            <div className="menu-filters">
              {cats.map((catName) => (
                <button
                  key={catName}
                  type="button"
                  className={"filter-btn" + (activeCat === catName ? " active" : "")}
                  onClick={() => setActiveCat(catName)}
                >
                  {catName}
                </button>
              ))}
            </div>

            <div style={{ marginTop: 12, marginBottom: 6 }}>
              <input
                className="admin-filter-input"
                style={{ background: "#fff" }}
                placeholder="Tìm theo tên / danh mục / ID..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>

            {loading && <p style={{ marginTop: 12 }}>Đang tải thực đơn...</p>}
            {error && !loading && <p className="admin-error-text" style={{ marginTop: 12 }}>{error}</p>}

            {!loading && !error && filteredItems.length === 0 && (
              <p style={{ marginTop: 12 }}>Không có món nào phù격.</p>
            )}

            {!loading && !error && filteredItems.length > 0 && (
              <>
                <div className="menu-grid menu-grid-staff">
                  {paginatedItems.map((item) => (
                    <ProductCard
                      key={item.id}
                      id={item.id}
                      title={item.name}
                      desc={item.desc}
                      price={item.price} // ProductCard sẽ tự format tiền nếu truyền number
                      tag={item.cat_name}
                      thumb={item.thumb}
                      status={item.status} 
                      type={item.type}
                      items={item.items} // ✅ truyền cho combo items
                      layout="vertical"
                    />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="menu-pagination menu-pagination-staff">
                    <span className="menu-page-label">Trang</span>
                    {Array.from({ length: totalPages }, (_, idx) => {
                      const p = idx + 1;
                      return (
                        <button
                          key={p}
                          type="button"
                          className={"menu-page-number" + (p === page ? " active" : "")}
                          onClick={() => setPage(p)}
                        >
                          {p}
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>

          <aside className="menu-cart-panel menu-cart-panel-staff">
            <h3 className="menu-cart-title">Đơn của khách</h3>

            <div className="menu-cart-items">
              {items.length === 0 && (
                <p className="menu-cart-empty">
                  Chưa có món nào. Hãy thêm món ở khung bên trái.
                </p>
              )}

              {items.map((item) => (
                <div key={item.id} className="menu-cart-item">
                  <div className="menu-cart-item-main">
                    <span className="menu-cart-item-name">{item.name}</span>
                    <div className="menu-cart-qty">
                      <button type="button" className="menu-cart-qty-btn" onClick={() => handleQtyChange(item.id, item.quantity - 1)}>−</button>
                      <span className="menu-cart-qty-value">x{item.quantity}</span>
                      <button type="button" className="menu-cart-qty-btn" onClick={() => handleQtyChange(item.id, item.quantity + 1)}>+</button>
                    </div>
                  </div>
                  <div className="menu-cart-item-right">
                    <span className="menu-cart-item-price">{formatMoney(item.price * item.quantity)}</span>
                    <button type="button" className="menu-cart-remove" onClick={() => removeItem(item.id)}>Xoá</button>
                  </div>
                </div>
              ))}

              {items.length > 0 && (
                <>
                  <div className="menu-cart-divider" />
                  <div className="menu-cart-summary">
                    <span>Tạm tính</span>
                    <strong>{formatMoney(subtotal)}</strong>
                  </div>
                </>
              )}
            </div>

            <div className="menu-cart-actions">
              <Link to="/gio-hang" className="btn-primary btn-full">
                Xem chi tiết &amp; thanh toán
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </O_S_BLayout>
  );
};

export default StaffOrderForCustomerPage;