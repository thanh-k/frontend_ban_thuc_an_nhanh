// src/pages/client/MenuPageLite.jsx
import React from "react";
import PageHeader from "../../components/client/common/PageHeader";
import ProductCard from "../../components/client/menu/ProductCard";
import { apiClient } from "../../api/client";

// chỉ hiển thị 6 món ngẫu nhiên (không bao gồm category thức uống)
const LIMIT = 6;

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const MenuPageLite = () => {
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [items, setItems] = React.useState([]);

  React.useEffect(() => {
    const run = async () => {
      setLoading(true);
      setError("");
      try {
        const [catsRes, prodRes] = await Promise.all([
          apiClient.get("/categories"),
          apiClient.get("/products"),
        ]);

        const cats = catsRes.data?.data || catsRes.data || [];
        const prods = prodRes.data?.data || prodRes.data || [];

        const categories = Array.isArray(cats) ? cats : [];
        const products = Array.isArray(prods) ? prods : [];

        const drinkCatIds = categories
          .filter((c) => {
            const n = String(c?.name || "").toLowerCase();
            // loại trừ các nhóm thức uống
            return n.includes("uống") || n.includes("đồ uống") || n.includes("drink") || n.includes("beverage");
          })
          .map((c) => String(c.id));

        const filtered = products.filter((p) => !drinkCatIds.includes(String(p.category_id)));

        const picked = shuffle(filtered).slice(0, LIMIT).map((p) => ({
          ...p,
          type: "product",
        }));

        setItems(picked);
      } catch (e) {
        console.error("Load lite menu failed", e);
        setError("Không tải được thực đơn.");
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    run();
  }, []);

  return (
    <section className="page page-menu">
      <div className="container">
        <PageHeader title="Thực đơn" />

        {loading ? (
          <p style={{ marginTop: 20 }}>Đang tải thực đơn...</p>
        ) : items.length === 0 ? (
          <p style={{ marginTop: 20 }}>Hiện chưa có món nào để hiển thị.</p>
        ) : (
          <div className="menu-grid" style={{ marginTop: 12 }}>
            {items.map((item) => (
              <ProductCard
                key={item.id}
                id={item.id}
                title={item.name}
                desc={item.description}
                price={item.price}
                tag={item.category_name}
                thumb={item.thumb}
                status={item.status}
                layout="vertical"
                viewOnly={true}
              />
            ))}
          </div>
        )}

        {error && (
          <p style={{ marginTop: 12, fontSize: 13, opacity: 0.8, fontStyle: "italic" }}>
            {error}
          </p>
        )}

        <div style={{ marginTop: 16, fontSize: 12, opacity: 0.75 }}>
          * Trang này chỉ hiển thị 6 món ngẫu nhiên (không bao gồm Thức uống) và chỉ để xem.
        </div>
      </div>
    </section>
  );
};

export default MenuPageLite;
