// src/components/client/menu/ProductCard.jsx
import React, { useMemo, useState } from "react";
import { useCart } from "../context/CartContext";

const ProductCard = (props) => {
  const it = props?.item;
  const viewOnly = !!props?.viewOnly;

  const merged = useMemo(() => {
    const status = props?.status ?? it?.status ?? null;

    return {
      id: props?.id ?? it?.id,
      title: props?.title ?? it?.name ?? it?.title,
      desc: props?.desc ?? it?.description ?? it?.desc,
      price: props?.price ?? it?.price,
      tag: props?.tag ?? it?.tag ?? it?.category_name,
      thumb: props?.thumb ?? it?.thumb,
      highlight: props?.highlight ?? it?.highlight ?? it?.is_featured ?? false,
      layout: props?.layout ?? "horizontal",
      type: props?.type ?? it?.type ?? "",
      items: props?.items ?? it?.items ?? [],
      status,
      isOutOfStock:
        props?.isOutOfStock ??
        it?.isOutOfStock ??
        String(status || "").toLowerCase() === "out_of_stock",
    };
  }, [props, it]);

  const { id, title, desc, price, tag, thumb, highlight, layout, type, items, isOutOfStock } =
    merged;

  const { addItem } = useCart();
  const [size, setSize] = useState("M");
  const [quantity, setQuantity] = useState(1);

  const comboDisplayItems = useMemo(() => {
    if (type !== "combo") return [];
    if (!Array.isArray(items) || items.length === 0) return [];

    return items
      .map((ci, idx) => {
        const name =
          ci?.product_name ||
          ci?.name ||
          ci?.title ||
          (ci?.product_id ? `SP #${ci.product_id}` : `Món #${idx + 1}`);
        const qty = Number(ci?.qty ?? ci?.quantity ?? 1);
        return { key: ci?.product_id ?? idx, name, qty };
      })
      .filter((x) => x?.name);
  }, [type, items]);

  if (id == null || !title) return null;

  const isImageUrl =
    typeof thumb === "string" && (thumb.startsWith("http") || thumb.startsWith("/"));

  const numericPrice =
    typeof price === "number"
      ? price
      : Number(String(price ?? "").replace(/[^\d]/g, "")) || 0;

  const displayPrice =
    typeof price === "number" ? price.toLocaleString("vi-VN") + "đ" : price;

  const handleAddToCart = () => {
    if (isOutOfStock) return;

    addItem({
      id,
      name: title,
      price: numericPrice,
      unitPrice: numericPrice,
      tag,
      size,
      quantity,
      comboItems: type === "combo" ? items : undefined,
      options: {},
    });
  };

  const isVertical = layout === "vertical";

  return (
    <article
      className={
        "menu-item" +
        (highlight ? " menu-item-highlight" : "") +
        (isVertical ? " menu-item-vertical" : "") +
        (isOutOfStock ? " menu-item-out" : "")
      }
    >
      <div className="menu-thumb-wrapper">
        <div
          className={"menu-thumb" + (!isImageUrl && thumb ? ` ${thumb}` : "")}
          style={isImageUrl ? { backgroundImage: `url(${thumb})` } : undefined}
        />
        {isOutOfStock && <span className="menu-stock-badge">Hết món</span>}
      </div>

      <div className="menu-info">
        <h3>{title}</h3>

        {desc && <p className="menu-desc">{desc}</p>}

        {/* ✅ Combo: hiện danh sách món trong combo */}
        {type === "combo" && comboDisplayItems.length > 0 && (
          <div className="combo-items-box">
            <div className="combo-items-title">Gồm:</div>
            <ul className="combo-items">
              {comboDisplayItems.map((x) => (
                <li key={x.key}>
                  {x.qty > 1 ? `${x.qty}x ` : ""}
                  {x.name}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="menu-meta">
          <span className="menu-price">{displayPrice}</span>
          {tag && <span className="menu-tag">{tag}</span>}
        </div>

        {/* ✅ viewOnly: ẩn toàn bộ phần đặt món */}
        {!viewOnly && (
          <div className="menu-custom">
            <div className="menu-custom-row">
              <label>
                Size:
                <select
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  disabled={isOutOfStock}
                >
                  <option value="S">S</option>
                  <option value="M">M</option>
                  <option value="L">L</option>
                </select>
              </label>

              <label>
                Số lượng:
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  disabled={isOutOfStock}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                />
              </label>
            </div>

            <button
              type="button"
              className={isOutOfStock ? "btn-disabled" : "btn-primary"}
              onClick={handleAddToCart}
              disabled={isOutOfStock}
            >
              {isOutOfStock ? "Tạm hết món" : "Thêm vào giỏ"}
            </button>
          </div>
        )}
      </div>
    </article>
  );
};

export default ProductCard;
