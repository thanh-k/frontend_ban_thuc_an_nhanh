// src/components/client/context/CartContext.jsx
import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  useEffect,
} from "react";

const CartContext = createContext(null);

// key lưu vào localStorage
const STORAGE_KEY = "ff_cart_v1";

// mặc định thông tin phục vụ
const defaultServiceInfo = {
  branch: "",
  type: "pickup", // pickup | table | takeaway
  tableNumber: "",
};


// parse giá "79.000đ" -> 79000 (hoặc number -> number)
const parsePrice = (priceVal) => {
  if (priceVal == null) return 0;
  if (typeof priceVal === "number") return Math.round(priceVal) || 0;
  const s = String(priceVal);
  const digits = s.replace(/[^\d]/g, "");
  return digits ? parseInt(digits, 10) : 0;
};




export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [serviceInfo, setServiceInfo] = useState(defaultServiceInfo);
  const [paymentMethod, setPaymentMethod] = useState("cash");

  // ---------- 1. LOAD LẠI GIỎ HÀNG TỪ localStorage KHI TAB MỞ LÊN ----------
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);

      if (Array.isArray(parsed.items)) {
        setItems(parsed.items);
      }
      if (parsed.serviceInfo) {
        setServiceInfo({ ...defaultServiceInfo, ...parsed.serviceInfo });
      }
      if (parsed.paymentMethod) {
        setPaymentMethod(parsed.paymentMethod);
      }
    } catch (err) {
      console.error("Không đọc được giỏ hàng từ localStorage:", err);
    }
  }, []);

  // ---------- 2. GHI RA localStorage MỖI KHI GIỎ HÀNG / THÔNG TIN ĐỔI ----------
  useEffect(() => {
    try {
      const payload = {
        items,
        serviceInfo,
        paymentMethod,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (err) {
      console.error("Không lưu được giỏ hàng:", err);
    }
  }, [items, serviceInfo, paymentMethod]);

  // ---------- 3. ĐỒNG BỘ REAL-TIME GIỮA CÁC TAB ----------
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue);
        setItems(Array.isArray(parsed.items) ? parsed.items : []);
        setServiceInfo({
          ...defaultServiceInfo,
          ...(parsed.serviceInfo || {}),
        });
        setPaymentMethod(parsed.paymentMethod || "cash");
      } catch (err) {
        console.error("Không parse được dữ liệu giỏ hàng từ tab khác:", err);
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // ---------- CÁC HÀM XỬ LÝ GIỎ HÀNG ----------

  // Thêm món (gộp món giống nhau)
  const addItem = (item) => {
    setItems((prev) => {
      const newItem = {
        id: `${item.name}-${item.size || "M"}-${Date.now()}`, // đơn giản, demo
        quantity: 1,
        ...item,
      };

      // nếu muốn gộp theo name + size + option:
      const idx = prev.findIndex(
        (p) =>
          p.name === item.name &&
          p.size === item.size &&
          JSON.stringify(p.options || {}) === JSON.stringify(item.options || {})
      );

      if (idx === -1) {
        return [...prev, { ...newItem, quantity: item.quantity || 1 }];
      }

      const clone = [...prev];
      clone[idx] = {
        ...clone[idx],
        quantity: clone[idx].quantity + (item.quantity || 1),
      };
      return clone;
    });
  };

  const updateItemQuantity = (id, newQty) => {
    if (newQty < 1) return;
    setItems((prev) =>
      prev.map((it) =>
        it.id === id
          ? {
              ...it,
              quantity: newQty,
            }
          : it
      )
    );
  };

  const removeItem = (id) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const clearCart = () => {
    setItems([]);
  };

  // ---------- TÍNH TOÁN TỔNG TIỀN / SỐ LƯỢNG ----------
  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, it) => sum + parsePrice(it.price) * (it.quantity || 1),
        0
      ),
    [items]
  );

  const totalQuantity = useMemo(
    () => items.reduce((sum, it) => sum + (it.quantity || 1), 0),
    [items]
  );

  const value = {
    items,
    subtotal,
    totalQuantity,
    addItem,
    updateItemQuantity,
    removeItem,
    clearCart,
    serviceInfo,
    setServiceInfo,
    paymentMethod,
    setPaymentMethod,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart phải được dùng bên trong CartProvider");
  }
  return ctx;
};


export default CartContext;
