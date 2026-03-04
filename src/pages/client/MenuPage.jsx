// src/pages/client/MenuPage.jsx
import React from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/client/common/PageHeader";
import ProductCard from "../../components/client/menu/ProductCard";
import { useCart } from "../../components/client/context/CartContext";
import { MENU_ITEMS, MENU_CATEGORIES } from "../../data/menuItems";
import { apiClient } from "../../api/client";

const ITEMS_PER_PAGE = 6;

const formatMoney = (n) =>
  (Number(n) || 0).toLocaleString("vi-VN", { maximumFractionDigits: 0 }) + "đ";

const MenuPage = ({ basePath = "", viewOnly = false, showCart = true } = {}) => {
  const [categories, setCategories] = React.useState([]);
  const [products, setProducts] = React.useState([]);
  const [combos, setCombos] = React.useState([]);

  const [activeCategory, setActiveCategory] = React.useState("ALL");
  const [page, setPage] = React.useState(1);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  const { items, subtotal, updateItemQuantity, removeItem } = useCart();

  const API_BASE = (apiClient.defaults && apiClient.defaults.baseURL) || "";

  const buildThumb = React.useCallback(
    (t) => {
      if (!t || typeof t !== "string") return undefined;
      return t.startsWith("http") ? t : `${API_BASE}${t}`;
    },
    [API_BASE]
  );

  // ✅ helper: load items for combos if /combos chưa có items
  const enrichCombosWithItems = React.useCallback(async (comboList) => {
    const list = Array.isArray(comboList) ? comboList : [];
    if (list.length === 0) return [];

    // nếu backend đã trả items rồi -> khỏi gọi thêm
    const alreadyHasItems = list.some((c) => Array.isArray(c.items) && c.items.length > 0);
    if (alreadyHasItems) return list;

    // gọi song song /combos/{id}
    const reqs = list.map((c) =>
      apiClient
        .get(`/combos/${c.id}`)
        .then((res) => ({ ok: true, id: c.id, data: res.data }))
        .catch(() => ({ ok: false, id: c.id, data: null }))
    );

    const results = await Promise.all(reqs);

    // map id -> items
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

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [catRes, prodRes, comboRes] = await Promise.all([
          apiClient.get("/categories"),
          apiClient.get("/products"),
          apiClient.get("/combos"),
        ]);

        const catData = catRes.data?.data || catRes.data || [];
        const prodData = prodRes.data?.data || prodRes.data || [];
        const comboDataRaw = comboRes.data?.data || comboRes.data || [];

        const activeCats = (Array.isArray(catData) ? catData : []).filter(
          (c) => c && (c.is_active === undefined || c.is_active === 1 || c.is_active === true)
        );

        const usableProducts = (Array.isArray(prodData) ? prodData : []).filter(
          (p) => p && p.status !== "hidden"
        );

        let usableCombos = (Array.isArray(comboDataRaw) ? comboDataRaw : []).filter(
          (c) => c && c.status !== "hidden"
        );

        // ✅ thêm items cho combo (nếu backend chưa trả)
        usableCombos = await enrichCombosWithItems(usableCombos);

        setCategories(activeCats);
        setProducts(usableProducts);
        setCombos(usableCombos);
      } catch (err) {
        console.error("Lỗi load menu từ API:", err);
        setError("Không tải được thực đơn trực tuyến, đang dùng dữ liệu mẫu.");

        const fallbackCats = MENU_CATEGORIES.map((name, idx) => ({
          id: idx + 1,
          name,
        }));

        const fallbackProducts = MENU_ITEMS.map((item, idx) => ({
          id: idx + 1,
          name: item.name,
          description: item.desc,
          price: item.price_raw || item.price || 0,
          status: "active",
          category_id: idx + 1,
          category_name: item.cat,
          thumb: item.thumb,
          is_featured: item.cat === "Combo" ? 1 : 0,
        }));

        setCategories(fallbackCats);
        setProducts(fallbackProducts);
        setCombos([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [enrichCombosWithItems]);

  React.useEffect(() => {
    setPage(1);
  }, [activeCategory]);

  const normalizedProducts = React.useMemo(() => {
    return products
      .filter((p) => p && (!p.status || p.status === "active" || p.status === "out_of_stock"))
      .map((p) => ({
        type: "product",
        id: String(p.id),
        raw_id: p.id,
        name: p.name,
        description: p.description,
        price: p.price,
        status: p.status || "active",
        category_id: p.category_id,
        category_name: p.category_name,
        thumb: p.thumb,
        is_featured: p.is_featured,
      }))
      .filter((x) => x.id && x.name);
  }, [products]);

  const normalizedCombos = React.useMemo(() => {
    return combos
      .filter((c) => c && (!c.status || c.status === "active" || c.status === "out_of_stock"))
      .map((c) => {
        const total = Number(c.total_price || 0);
        const discount = Number(c.discount_price || 0);

        // ✅ nếu discount_price là GIÁ SAU GIẢM thì dùng luôn
        // nếu discount_price là SỐ TIỀN GIẢM thì dùng total - discount
        // Bạn đang set desc là "Giảm xxx" => discount là số tiền giảm
        const finalPrice = Math.max(0, total - discount);

        return {
          type: "combo",
          id: `combo-${c.id}`,
          raw_id: c.id,
          name: c.name,
          description:
            discount > 0
              ? `Giá gốc ${formatMoney(total)} • Giảm ${formatMoney(discount)}`
              : undefined,
          price: finalPrice,
          status: c.status || "active",
          category_id: c.category_id,
          category_name: c.category_name || "Combo",
          thumb: c.thumb,
          is_featured: true,

          // ✅ QUAN TRỌNG: combo items để ProductCard render
          items: Array.isArray(c.items) ? c.items : [],
        };
      })
      .filter((x) => x.id && x.name);
  }, [combos]);

  const allItems = React.useMemo(() => {
    // ✅ ưu tiên sort featured lên trước nếu muốn
    return [...normalizedProducts, ...normalizedCombos];
  }, [normalizedProducts, normalizedCombos]);

  const filtered =
    activeCategory === "ALL"
      ? allItems
      : allItems.filter((x) => String(x.category_id) === String(activeCategory));

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);

  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedItems = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleQtyChange = (id, newQty) => {
    if (newQty < 1) return;
    updateItemQuantity(id, newQty);
  };

  const filterButtons = [
    { id: "ALL", name: "Tất cả" },
    ...categories.map((c) => ({ id: c.id, name: c.name })),
  ];

  return (
    <section className="page page-menu">
      <div className="container">
        <PageHeader title="Thực đơn Fast Food Restaurant" />

        <div className="menu-layout">
          <div className="menu-main">
            <div className="menu-filters">
              {filterButtons.map((cat) => (
                <button
                  key={cat.id}
                  className={`filter-btn ${activeCategory === cat.id ? "active" : ""}`}
                  onClick={() => setActiveCategory(cat.id)}
                  type="button"
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {loading ? (
              <p style={{ marginTop: 20 }}>Đang tải thực đơn...</p>
            ) : paginatedItems.length === 0 ? (
              <p style={{ marginTop: 20 }}>Hiện chưa có món nào trong danh mục này.</p>
            ) : (
              <div className="menu-grid">
                {paginatedItems.map((item) => (
                  <ProductCard
                    key={item.id}
                    id={item.id}
                    title={item.name}
                    desc={item.description}
                    price={item.price}
                    tag={item.category_name}
                    thumb={buildThumb(item.thumb)}
                    highlight={item.is_featured === 1 || item.is_featured === true}
                    status={item.status}
                    type={item.type}          // ✅ combo detection
                    items={item.items || []}  // ✅ combo items list
                    layout="vertical"
                    viewOnly={viewOnly}
                  />
                ))}
              </div>
            )}

            {!loading && totalPages > 1 && (
              <div className="menu-pagination">
                <span className="menu-page-label">Trang</span>
                {Array.from({ length: totalPages }, (_, idx) => {
                  const p = idx + 1;
                  return (
                    <button
                      key={p}
                      type="button"
                      className={"menu-page-number" + (p === safePage ? " active" : "")}
                      onClick={() => setPage(p)}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            )}

            {error && (
              <p style={{ marginTop: 12, fontSize: 13, opacity: 0.8, fontStyle: "italic" }}>
                {error}
              </p>
            )}
          </div>

          {showCart && (
          <aside className="menu-cart-panel">
            <h3 className="menu-cart-title">Tóm tắt đơn hàng</h3>

            <div className="menu-cart-items">
              {items.length === 0 && <p className="menu-cart-empty">Giỏ hàng đang trống.</p>}

              {items.map((item) => (
                <div key={item.id} className="menu-cart-item">
                  <div className="menu-cart-item-main">
                    <span className="menu-cart-item-name">{item.name}</span>

                    <div className="menu-cart-qty">
                      <button
                        type="button"
                        className="menu-cart-qty-btn"
                        onClick={() => handleQtyChange(item.id, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span className="menu-cart-qty-value">x{item.quantity}</span>
                      <button
                        type="button"
                        className="menu-cart-qty-btn"
                        onClick={() => handleQtyChange(item.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="menu-cart-item-right">
                    <span className="menu-cart-item-price">
                      {formatMoney(item.unitPrice || item.price)}
                    </span>
                    <button
                      type="button"
                      className="menu-cart-remove"
                      onClick={() => removeItem(item.id)}
                    >
                      Xoá
                    </button>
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
              <Link to={`${basePath}/gio-hang`} className="btn-primary btn-full">
                Thanh toán
              </Link>
            </div>
          </aside>
        )}

        </div>
      </div>
    </section>
  );
};

export default MenuPage;
