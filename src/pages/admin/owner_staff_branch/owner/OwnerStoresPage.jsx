// src/pages/admin/owner_staff_branch/owner/OwnerStoresPage.jsx
import React, { useEffect, useMemo, useState } from "react";
import O_S_BLayout from "../../../../components/admin/owner_staff_branch/O_S_BLayout";
import { apiClient } from "../../../../api/client";

const unwrapPagination = (resData) => {
  const d = resData?.data?.data ? resData.data : resData;
  const list = d?.data ? d.data : Array.isArray(d) ? d : [];
  const currentPage = d?.current_page ?? 1;
  const lastPage = d?.last_page ?? 1;
  const total = d?.total ?? list.length ?? 0;
  const perPage = d?.per_page ?? list.length ?? 10;
  return { list, currentPage, lastPage, total, perPage };
};

const parseValidationMessage = (err) => {
  const data = err?.response?.data;
  if (!data) return err?.message || "Có lỗi xảy ra";
  if (data?.message && !data?.errors) return data.message;
  if (data?.errors) return Object.values(data.errors).flat().join("\n");
  return data?.message || "Có lỗi xảy ra";
};

const Pagination = ({ page, lastPage, total, onChange }) => {
  const canPrev = page > 1;
  const canNext = page < lastPage;

  return (
    <div className="admin-pagination">
      <div className="admin-pagination-left">
        <span className="admin-muted">Tổng: {total}</span>
      </div>

      <div className="admin-pagination-right">
        <button
          type="button"
          className="btn-ghost btn-xs"
          disabled={!canPrev}
          onClick={() => onChange(page - 1)}
        >
          ◀ Trước
        </button>

        <span className="admin-pagination-page">
          Trang <b>{page}</b> / {lastPage}
        </span>

        <button
          type="button"
          className="btn-ghost btn-xs"
          disabled={!canNext}
          onClick={() => onChange(page + 1)}
        >
          Sau ▶
        </button>
      </div>
    </div>
  );
};

const Modal = ({ open, title, subtitle, onClose, children, footer }) => {
  if (!open) return null;
  return (
    <div className="admin-modal-overlay" role="dialog" aria-modal="true">
      <div className="admin-modal-card">
        <div className="admin-modal-header">
          <div>
            <h3 className="admin-modal-title">{title}</h3>
            {subtitle ? <p className="admin-modal-sub">{subtitle}</p> : null}
          </div>

          <button type="button" className="btn-ghost btn-xs" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="admin-modal-body">{children}</div>

        <div className="admin-modal-footer">
          {footer || (
            <button type="button" className="btn-ghost" onClick={onClose}>
              Đóng
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * ✅ Mỗi resource có state riêng: keyword/page/per_page => search độc lập từng chức năng
 * - endpoint: "/branches"...
 * - defaultPerPage: set riêng, ví dụ products = 5
 */
const usePagedResource = ({ keyName, endpoint, defaultPerPage = 10 }) => {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(defaultPerPage);
  const [total, setTotal] = useState(0);
  const [lastPage, setLastPage] = useState(1);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchData = async (override = {}) => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page,
        per_page: perPage,
        keyword: keyword || undefined,
        ...override,
      };

      const res = await apiClient.get(endpoint, { params });
      const { list, currentPage, lastPage, total, perPage: serverPerPage } =
        unwrapPagination(res.data);

      setItems(list);
      setPage(currentPage);
      setLastPage(lastPage);
      setTotal(total);
      setPerPage(serverPerPage || perPage);
    } catch (e) {
      setError(
        e?.response?.data?.message || e.message || `Load ${keyName} thất bại`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, perPage]);

  const onSearch = async () => {
    setPage(1);
    await fetchData({ page: 1 });
  };

  const onReset = async () => {
    setKeyword("");
    setPage(1);
    await fetchData({ page: 1, keyword: undefined });
  };

  const refresh = async () => fetchData();

  return {
    items,
    page,
    perPage,
    total,
    lastPage,
    keyword,
    setKeyword,
    setPage,
    setPerPage,
    loading,
    error,
    onSearch,
    onReset,
    refresh,
    setItems,
  };
};

const OwnerStoresPage = () => {
  // ===== DATA =====
  const branchesApi = usePagedResource({
    keyName: "branches",
    endpoint: "/branches",
    defaultPerPage: 10,
  });

  const usersApi = usePagedResource({
    keyName: "users",
    endpoint: "/users",
    defaultPerPage: 10,
  });

  const couponsApi = usePagedResource({
    keyName: "coupons",
    endpoint: "/coupons",
    defaultPerPage: 10,
  });

  // ✅ món ăn 5 / trang
  const productsApi = usePagedResource({
    keyName: "products",
    endpoint: "/products",
    defaultPerPage: 5,
  });

  const combosApi = usePagedResource({
    keyName: "combos",
    endpoint: "/combos",
    defaultPerPage: 10,
  });

  // ===== MODAL CONTROL =====
  // modal: null | { type: 'branch'|'user'|'coupon'|'product'|'combo', mode:'add'|'edit', data?:object }
  const [modal, setModal] = useState(null);

  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const isEdit = modal?.mode === "edit";

  const closeModal = () => {
    setModal(null);
    setSaving(false);
    setFormError("");
  };

  // ===== FORMS =====
  // Branch
  const [branchId, setBranchId] = useState(null);
  const [branchName, setBranchName] = useState("");
  const [branchAddress, setBranchAddress] = useState("");
  const [branchHours, setBranchHours] = useState("");
  const [branchTables, setBranchTables] = useState("");

  // User
  const [userId, setUserId] = useState(null);
  const [userUsername, setUserUsername] = useState("");
  const [userFullName, setUserFullName] = useState("");
  const [userRole, setUserRole] = useState("BRANCH");
  const [userBranchId, setUserBranchId] = useState("");

  // Coupon
  const [couponId, setCouponId] = useState(null);
  const [couponCode, setCouponCode] = useState("");
  const [couponType, setCouponType] = useState("percent");
  const [couponValue, setCouponValue] = useState("");
  const [couponNote, setCouponNote] = useState("");

  // Product
  const [productId, setProductId] = useState(null);
  const [productName, setProductName] = useState("");
  const [productCategoryId, setProductCategoryId] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productStatus, setProductStatus] = useState("active");
  const [productImage, setProductImage] = useState(null);

  // Combo
  const [comboId, setComboId] = useState(null);
  const [comboName, setComboName] = useState("");
  const [comboStatus, setComboStatus] = useState("active");
  const [comboDiscount, setComboDiscount] = useState("");
  const [comboImage, setComboImage] = useState(null);
  const [comboItems, setComboItems] = useState([
    { product_id: "", qty: 1, price: "" },
  ]);

  const branchOptions = useMemo(
    () => branchesApi.items || [],
    [branchesApi.items]
  );

  // ===== OPEN ADD =====
  const openAddBranch = () => {
    setFormError("");
    setBranchId(null);
    setBranchName("");
    setBranchAddress("");
    setBranchHours("");
    setBranchTables("");
    setModal({ type: "branch", mode: "add" });
  };

  const openAddUser = () => {
    setFormError("");
    setUserId(null);
    setUserUsername("");
    setUserFullName("");
    setUserRole("BRANCH");
    setUserBranchId("");
    setModal({ type: "user", mode: "add" });
  };

  const openAddCoupon = () => {
    setFormError("");
    setCouponId(null);
    setCouponCode("");
    setCouponType("percent");
    setCouponValue("");
    setCouponNote("");
    setModal({ type: "coupon", mode: "add" });
  };

  const openAddProduct = () => {
    setFormError("");
    setProductId(null);
    setProductName("");
    setProductCategoryId("");
    setProductPrice("");
    setProductStatus("active");
    setProductImage(null);
    setModal({ type: "product", mode: "add" });
  };

  const openAddCombo = () => {
    setFormError("");
    setComboId(null);
    setComboName("");
    setComboStatus("active");
    setComboDiscount("");
    setComboImage(null);
    setComboItems([{ product_id: "", qty: 1, price: "" }]);
    setModal({ type: "combo", mode: "add" });
  };

  // ===== OPEN EDIT (Khung sửa giống khung thêm) =====
  const openEditBranch = (b) => {
    setFormError("");
    setBranchId(b.id);
    setBranchName(b.name || b.branch_name || "");
    setBranchAddress(b.address || "");
    setBranchHours(b.open_hours || b.hours || "");
    setBranchTables(
      String(b.tables_count ?? b.table_count ?? b.capacity_tables ?? "")
    );
    setModal({ type: "branch", mode: "edit", data: b });
  };

  const openEditUser = (u) => {
    setFormError("");
    setUserId(u.id);
    setUserUsername(u.username || "");
    setUserFullName(u.full_name || u.name || "");
    setUserRole(u.role || u.role_code || "BRANCH");
    setUserBranchId(String(u.branch_id ?? u.branch?.id ?? ""));
    setModal({ type: "user", mode: "edit", data: u });
  };

  const openEditCoupon = (c) => {
    setFormError("");
    setCouponId(c.id);
    setCouponCode(c.code || c.coupon_code || "");
    setCouponType(c.type || (c.is_percent ? "percent" : "fixed") || "percent");
    setCouponValue(String(c.value ?? c.amount ?? ""));
    setCouponNote(c.note || c.description || "");
    setModal({ type: "coupon", mode: "edit", data: c });
  };

  const openEditProduct = (p) => {
    setFormError("");
    setProductId(p.id);
    setProductName(p.name || p.title || "");
    setProductCategoryId(String(p.category_id ?? p.category?.id ?? ""));
    setProductPrice(String(p.price ?? ""));
    setProductStatus(p.status || (p.is_active ? "active" : "inactive") || "active");
    setProductImage(null); // edit: upload mới nếu cần
    setModal({ type: "product", mode: "edit", data: p });
  };

  const openEditCombo = (c) => {
    setFormError("");
    setComboId(c.id);
    setComboName(c.name || "");
    setComboStatus(c.status || (c.is_active ? "active" : "inactive") || "active");
    setComboDiscount(String(c.discount ?? ""));
    setComboImage(null);

    const items =
      Array.isArray(c.items) && c.items.length
        ? c.items.map((it) => ({
            product_id: String(it.product_id ?? it.product?.id ?? ""),
            qty: it.qty ?? it.quantity ?? 1,
            price: it.price ?? "",
          }))
        : [{ product_id: "", qty: 1, price: "" }];

    setComboItems(items);
    setModal({ type: "combo", mode: "edit", data: c });
  };

  // ===== SUBMIT =====
  const submitBranch = async () => {
    try {
      setSaving(true);
      setFormError("");

      const payload = {
        name: branchName,
        address: branchAddress,
        open_hours: branchHours,
        tables_count: branchTables ? Number(branchTables) : null,
      };

      if (isEdit && branchId) {
        await apiClient.put(`/branches/${branchId}`, payload);
      } else {
        await apiClient.post("/branches", payload);
      }

      await branchesApi.refresh();
      closeModal();
    } catch (e) {
      setFormError(parseValidationMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const submitUser = async () => {
    try {
      setSaving(true);
      setFormError("");

      const payload = {
        username: userUsername,
        full_name: userFullName,
        role: userRole,
        branch_id: userBranchId ? Number(userBranchId) : null,
      };

      if (isEdit && userId) {
        await apiClient.put(`/users/${userId}`, payload);
      } else {
        await apiClient.post("/users", payload);
      }

      await usersApi.refresh();
      closeModal();
    } catch (e) {
      setFormError(parseValidationMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const submitCoupon = async () => {
    try {
      setSaving(true);
      setFormError("");

      const payload = {
        code: couponCode,
        type: couponType,
        value: couponValue ? Number(couponValue) : 0,
        note: couponNote || null,
      };

      if (isEdit && couponId) {
        await apiClient.put(`/coupons/${couponId}`, payload);
      } else {
        await apiClient.post("/coupons", payload);
      }

      await couponsApi.refresh();
      closeModal();
    } catch (e) {
      setFormError(parseValidationMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const submitProduct = async () => {
    try {
      setSaving(true);
      setFormError("");

      const fd = new FormData();
      fd.append("name", productName);
      fd.append("category_id", String(productCategoryId));
      fd.append("price", String(productPrice));
      fd.append("status", productStatus);
      if (productImage) fd.append("image", productImage);

      if (isEdit && productId) {
        // NOTE: nếu backend dùng PUT multipart, OK.
        // Nếu backend cần POST + _method=PUT thì thêm:
        // fd.append("_method","PUT");
        await apiClient.post(`/products/${productId}`, fd);
      } else {
        await apiClient.post("/products", fd);
      }

      await productsApi.refresh();
      closeModal();
    } catch (e) {
      setFormError(parseValidationMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const submitCombo = async () => {
    try {
      setSaving(true);
      setFormError("");

      const fd = new FormData();
      fd.append("name", comboName);
      fd.append("status", comboStatus);
      if (comboDiscount !== "") fd.append("discount", String(comboDiscount));
      if (comboImage) fd.append("image", comboImage);

      const normalized = comboItems
        .filter((it) => it.product_id)
        .map((it) => ({
          product_id: Number(it.product_id),
          qty: Number(it.qty || 1),
          price: it.price === "" ? null : Number(it.price),
        }));

      fd.append("items", JSON.stringify(normalized));

      if (isEdit && comboId) {
        // tương tự product (multipart)
        await apiClient.post(`/combos/${comboId}`, fd);
      } else {
        await apiClient.post("/combos", fd);
      }

      await combosApi.refresh();
      closeModal();
    } catch (e) {
      setFormError(parseValidationMessage(e));
    } finally {
      setSaving(false);
    }
  };

  // ===== COMMON RENDER =====
  const renderSearch = (api, placeholder) => (
    <div className="admin-toolbar">
      <input
        className="admin-input admin-search-input"
        placeholder={placeholder}
        value={api.keyword}
        onChange={(e) => api.setKeyword(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && api.onSearch()}
      />
      <button className="btn-ghost" type="button" onClick={api.onSearch}>
        Tìm
      </button>
      <button className="btn-ghost" type="button" onClick={api.onReset}>
        Reset
      </button>
    </div>
  );

  const modalTitle = useMemo(() => {
    if (!modal) return "";
    const modeText = modal.mode === "edit" ? "Sửa" : "Thêm";
    const map = {
      branch: "cửa hàng",
      user: "tài khoản",
      coupon: "ưu đãi",
      product: "món ăn",
      combo: "combo",
    };
    return `${modeText} ${map[modal.type] || ""}`.trim();
  }, [modal]);

  const modalSubtitle = useMemo(() => {
    if (!modal) return "";
    if (modal.mode === "edit") return "Cập nhật thông tin";
    return "Nhập thông tin để tạo mới";
  }, [modal]);

  const modalSubmit = () => {
    if (!modal) return;
    if (modal.type === "branch") return submitBranch();
    if (modal.type === "user") return submitUser();
    if (modal.type === "coupon") return submitCoupon();
    if (modal.type === "product") return submitProduct();
    if (modal.type === "combo") return submitCombo();
  };

  const modalBody = () => {
    if (!modal) return null;

    if (modal.type === "branch") {
      return (
        <div className="admin-form">
          <div className="admin-form-row">
            <label>Tên cửa hàng *</label>
            <input
              className="admin-input"
              value={branchName}
              onChange={(e) => setBranchName(e.target.value)}
            />
          </div>
          <div className="admin-form-row">
            <label>Địa chỉ</label>
            <input
              className="admin-input"
              value={branchAddress}
              onChange={(e) => setBranchAddress(e.target.value)}
            />
          </div>
          <div className="admin-form-row">
            <label>Giờ hoạt động</label>
            <input
              className="admin-input"
              placeholder="VD: 10:00 - 22:00"
              value={branchHours}
              onChange={(e) => setBranchHours(e.target.value)}
            />
          </div>
          <div className="admin-form-row">
            <label>Sức chứa (bàn)</label>
            <input
              className="admin-input"
              type="number"
              value={branchTables}
              onChange={(e) => setBranchTables(e.target.value)}
            />
          </div>
        </div>
      );
    }

    if (modal.type === "user") {
      return (
        <div className="admin-form">
          <div className="admin-form-row">
            <label>Username *</label>
            <input
              className="admin-input"
              value={userUsername}
              onChange={(e) => setUserUsername(e.target.value)}
              disabled={modal.mode === "edit"} // thường edit không đổi username
            />
          </div>
          <div className="admin-form-row">
            <label>Họ tên</label>
            <input
              className="admin-input"
              value={userFullName}
              onChange={(e) => setUserFullName(e.target.value)}
            />
          </div>
          <div className="admin-form-row">
            <label>Vai trò</label>
            <select
              className="admin-select"
              value={userRole}
              onChange={(e) => setUserRole(e.target.value)}
            >
              <option value="BRANCH">Quản lý chi nhánh</option>
              <option value="STAFF">Nhân viên</option>
              <option value="OWNER">Chủ hệ thống</option>
              <option value="ADMIN">Admin hệ thống</option>
            </select>
          </div>
          <div className="admin-form-row">
            <label>Thuộc cửa hàng</label>
            <select
              className="admin-select"
              value={userBranchId}
              onChange={(e) => setUserBranchId(e.target.value)}
            >
              <option value="">-- Không gán --</option>
              {branchOptions.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name || b.branch_name || `Branch #${b.id}`}
                </option>
              ))}
            </select>
          </div>
        </div>
      );
    }

    if (modal.type === "coupon") {
      return (
        <div className="admin-form">
          <div className="admin-form-row">
            <label>Mã ưu đãi *</label>
            <input
              className="admin-input"
              placeholder="VD: WELCOME10"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
            />
          </div>
          <div className="admin-form-row">
            <label>Loại ưu đãi</label>
            <select
              className="admin-select"
              value={couponType}
              onChange={(e) => setCouponType(e.target.value)}
            >
              <option value="percent">Giảm theo %</option>
              <option value="fixed">Giảm theo số tiền</option>
            </select>
          </div>
          <div className="admin-form-row">
            <label>Giá trị</label>
            <input
              className="admin-input"
              type="number"
              value={couponValue}
              onChange={(e) => setCouponValue(e.target.value)}
            />
          </div>
          <div className="admin-form-row">
            <label>Ghi chú</label>
            <input
              className="admin-input"
              placeholder="VD: áp dụng cho đơn >150k"
              value={couponNote}
              onChange={(e) => setCouponNote(e.target.value)}
            />
          </div>
        </div>
      );
    }

    if (modal.type === "product") {
      return (
        <div className="admin-form">
          <div className="admin-form-row">
            <label>Tên món *</label>
            <input
              className="admin-input"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
            />
          </div>
          <div className="admin-form-row">
            <label>Category ID *</label>
            <input
              className="admin-input"
              type="number"
              value={productCategoryId}
              onChange={(e) => setProductCategoryId(e.target.value)}
            />
          </div>
          <div className="admin-form-row">
            <label>Giá *</label>
            <input
              className="admin-input"
              type="number"
              value={productPrice}
              onChange={(e) => setProductPrice(e.target.value)}
            />
          </div>
          <div className="admin-form-row">
            <label>Trạng thái</label>
            <select
              className="admin-select"
              value={productStatus}
              onChange={(e) => setProductStatus(e.target.value)}
            >
              <option value="active">Đang bán</option>
              <option value="out_of_stock">Tạm hết</option>
              <option value="inactive">Ngừng bán</option>
            </select>
          </div>
          <div className="admin-form-row">
            <label>Ảnh (tuỳ chọn)</label>
            <input
              className="admin-input"
              type="file"
              accept="image/*"
              onChange={(e) => setProductImage(e.target.files?.[0] || null)}
            />
          </div>
        </div>
      );
    }

    // combo
    return (
      <div className="admin-form">
        <div className="admin-form-row">
          <label>Tên combo *</label>
          <input
            className="admin-input"
            value={comboName}
            onChange={(e) => setComboName(e.target.value)}
          />
        </div>

        <div className="admin-form-row">
          <label>Trạng thái</label>
          <select
            className="admin-select"
            value={comboStatus}
            onChange={(e) => setComboStatus(e.target.value)}
          >
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>
        </div>

        <div className="admin-form-row">
          <label>Giảm giá (tuỳ chọn)</label>
          <input
            className="admin-input"
            type="number"
            value={comboDiscount}
            onChange={(e) => setComboDiscount(e.target.value)}
          />
        </div>

        <div className="admin-form-row">
          <label>Ảnh (tuỳ chọn)</label>
          <input
            className="admin-input"
            type="file"
            accept="image/*"
            onChange={(e) => setComboImage(e.target.files?.[0] || null)}
          />
        </div>

        <div className="admin-form-row">
          <label>Danh sách món trong combo *</label>

          <div className="admin-combo-items">
            {comboItems.map((it, idx) => (
              <div key={idx} className="admin-combo-item-row">
                <select
                  className="admin-select"
                  value={it.product_id}
                  onChange={(e) => {
                    const next = [...comboItems];
                    next[idx] = { ...next[idx], product_id: e.target.value };
                    setComboItems(next);
                  }}
                >
                  <option value="">-- Chọn món --</option>
                  {productsApi.items.map((p) => (
                    <option key={p.id} value={p.id}>
                      #{p.id} - {p.name || p.title}
                    </option>
                  ))}
                </select>

                <input
                  className="admin-input"
                  type="number"
                  min={1}
                  value={it.qty}
                  onChange={(e) => {
                    const next = [...comboItems];
                    next[idx] = { ...next[idx], qty: e.target.value };
                    setComboItems(next);
                  }}
                  placeholder="SL"
                  style={{ width: 90 }}
                />

                <input
                  className="admin-input"
                  type="number"
                  value={it.price}
                  onChange={(e) => {
                    const next = [...comboItems];
                    next[idx] = { ...next[idx], price: e.target.value };
                    setComboItems(next);
                  }}
                  placeholder="Giá"
                  style={{ width: 120 }}
                />

                <button
                  type="button"
                  className="btn-ghost btn-xs"
                  onClick={() => {
                    const next = comboItems.filter((_, i) => i !== idx);
                    setComboItems(
                      next.length
                        ? next
                        : [{ product_id: "", qty: 1, price: "" }]
                    );
                  }}
                >
                  Xóa
                </button>
              </div>
            ))}

            <button
              type="button"
              className="btn-ghost"
              onClick={() =>
                setComboItems([
                  ...comboItems,
                  { product_id: "", qty: 1, price: "" },
                ])
              }
              style={{ marginTop: 8 }}
            >
              + Thêm món
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ===== UI =====
  return (
    <O_S_BLayout title="Cửa hàng & Nhân sự">
      {/* ===================== KHU 1: 2 CỘT ===================== */}
      <div className="owner-two-col">
        {/* ===== CỬA HÀNG ===== */}
        <div className="admin-card">
          <div className="admin-card-title-row">
            <h2>Danh sách cửa hàng</h2>
          </div>
          <p className="admin-card-sub">
            Cập nhật địa chỉ, giờ hoạt động và sức chứa phục vụ hệ thống đặt bàn.
          </p>

          {renderSearch(branchesApi, "Tìm theo tên/địa chỉ...")}

          <table className="admin-table">
            <thead>
              <tr>
                <th>Tên cửa hàng</th>
                <th>Địa chỉ</th>
                <th>Giờ hoạt động</th>
                <th>Sức chứa (bàn)</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {branchesApi.loading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center" }}>
                    Đang tải...
                  </td>
                </tr>
              ) : branchesApi.error ? (
                <tr>
                  <td
                    colSpan={5}
                    style={{ textAlign: "center", color: "crimson" }}
                  >
                    {branchesApi.error}
                  </td>
                </tr>
              ) : branchesApi.items.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center" }}>
                    Chưa có cửa hàng
                  </td>
                </tr>
              ) : (
                branchesApi.items.map((b) => (
                  <tr key={b.id}>
                    <td>{b.name || b.branch_name || `Branch #${b.id}`}</td>
                    <td>{b.address || "-"}</td>
                    <td>{b.open_hours || b.hours || "-"}</td>
                    <td>
                      {b.tables_count ||
                        b.table_count ||
                        b.capacity_tables ||
                        "-"}
                    </td>
                    <td>
                      <button
                        className="btn-ghost btn-xs"
                        type="button"
                        onClick={() => openEditBranch(b)}
                      >
                        Sửa
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <Pagination
            page={branchesApi.page}
            lastPage={branchesApi.lastPage}
            total={branchesApi.total}
            onChange={branchesApi.setPage}
          />

          <button
            className="btn-primary"
            style={{ marginTop: 12 }}
            onClick={openAddBranch}
          >
            + Thêm cửa hàng
          </button>
        </div>

        {/* ===== USERS ===== */}
        <div className="admin-card">
          <div className="admin-card-title-row">
            <h2>Tài khoản Quản lý & Nhân viên</h2>
          </div>
          <p className="admin-card-sub">
            Thêm/xóa tài khoản quản lý chi nhánh và nhân viên, gán vai trò tương
            ứng.
          </p>

          {renderSearch(usersApi, "Tìm theo username/tên...")}

          <table className="admin-table">
            <thead>
              <tr>
                <th>Tên đăng nhập</th>
                <th>Họ tên</th>
                <th>Vai trò</th>
                <th>Thuộc cửa hàng</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {usersApi.loading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center" }}>
                    Đang tải...
                  </td>
                </tr>
              ) : usersApi.error ? (
                <tr>
                  <td
                    colSpan={5}
                    style={{ textAlign: "center", color: "crimson" }}
                  >
                    {usersApi.error}
                  </td>
                </tr>
              ) : usersApi.items.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center" }}>
                    Chưa có tài khoản
                  </td>
                </tr>
              ) : (
                usersApi.items.map((u) => (
                  <tr key={u.id}>
                    <td>{u.username || u.email || `user#${u.id}`}</td>
                    <td>{u.full_name || u.name || "-"}</td>
                    <td>{u.role || u.role_code || "-"}</td>
                    <td>
                      {u.branch?.name || u.branch_name || u.branch_id || "-"}
                    </td>
                    <td>
                      <button
                        className="btn-ghost btn-xs"
                        type="button"
                        onClick={() => openEditUser(u)}
                      >
                        Sửa
                      </button>
                      <button className="btn-ghost btn-xs" type="button">
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <Pagination
            page={usersApi.page}
            lastPage={usersApi.lastPage}
            total={usersApi.total}
            onChange={usersApi.setPage}
          />

          <button
            className="btn-primary"
            style={{ marginTop: 12 }}
            onClick={openAddUser}
          >
            + Thêm tài khoản
          </button>
        </div>
      </div>

      {/* ===================== KHU 2: 3 CỘT ===================== */}
      <div className="admin-grid-3" style={{ marginTop: 24 }}>
        {/* ===== COUPONS ===== */}
        <div className="admin-card">
          <div className="admin-card-title-row">
            <h2>Ưu đãi & mã giảm giá</h2>
          </div>
          <p className="admin-card-sub">
            Tạo mã giảm giá dùng chung toàn hệ thống, chi nhánh có thể bật/tắt.
          </p>

          {renderSearch(couponsApi, "Tìm theo mã...")}

          <table className="admin-table">
            <thead>
              <tr>
                <th>Mã</th>
                <th>Loại</th>
                <th>Giá trị</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {couponsApi.loading ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center" }}>
                    Đang tải...
                  </td>
                </tr>
              ) : couponsApi.error ? (
                <tr>
                  <td
                    colSpan={4}
                    style={{ textAlign: "center", color: "crimson" }}
                  >
                    {couponsApi.error}
                  </td>
                </tr>
              ) : couponsApi.items.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center" }}>
                    Chưa có ưu đãi
                  </td>
                </tr>
              ) : (
                couponsApi.items.map((c) => (
                  <tr key={c.id}>
                    <td>{c.code || c.coupon_code || `#${c.id}`}</td>
                    <td>{c.type || (c.is_percent ? "%" : "VND") || "-"}</td>
                    <td>{c.value ?? c.amount ?? "-"}</td>
                    <td>
                      <button
                        className="btn-ghost btn-xs"
                        type="button"
                        onClick={() => openEditCoupon(c)}
                      >
                        Sửa
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <Pagination
            page={couponsApi.page}
            lastPage={couponsApi.lastPage}
            total={couponsApi.total}
            onChange={couponsApi.setPage}
          />

          <button
            className="btn-primary"
            style={{ marginTop: 12 }}
            onClick={openAddCoupon}
          >
            + Thêm ưu đãi
          </button>
        </div>

        {/* ===== PRODUCTS (5 / page) ===== */}
        <div className="admin-card">
          <div className="admin-card-title-row">
            <h2>Quản lý món ăn</h2>
          </div>
          <p className="admin-card-sub">
            Thêm/xóa/sửa món ăn gốc – chi nhánh kế thừa để bật/tắt trạng thái
            bán.
          </p>

          {renderSearch(productsApi, "Tìm theo tên món...")}

          <table className="admin-table">
            <thead>
              <tr>
                <th>Tên món</th>
                <th>Danh mục</th>
                <th>Giá gốc</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {productsApi.loading ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center" }}>
                    Đang tải...
                  </td>
                </tr>
              ) : productsApi.error ? (
                <tr>
                  <td
                    colSpan={4}
                    style={{ textAlign: "center", color: "crimson" }}
                  >
                    {productsApi.error}
                  </td>
                </tr>
              ) : productsApi.items.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center" }}>
                    Chưa có món ăn
                  </td>
                </tr>
              ) : (
                productsApi.items.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name || p.title || `#${p.id}`}</td>
                    <td>
                      {p.category?.name ||
                        p.category_name ||
                        p.category_id ||
                        "-"}
                    </td>
                    <td>{p.price ?? "-"}</td>
                    <td>
                      <button
                        className="btn-ghost btn-xs"
                        type="button"
                        onClick={() => openEditProduct(p)}
                      >
                        Sửa
                      </button>
                      <button className="btn-ghost btn-xs" type="button">
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <Pagination
            page={productsApi.page}
            lastPage={productsApi.lastPage}
            total={productsApi.total}
            onChange={productsApi.setPage}
          />

          <button
            className="btn-primary"
            style={{ marginTop: 12 }}
            onClick={openAddProduct}
          >
            + Thêm món ăn
          </button>
        </div>

        {/* ===== COMBOS ===== */}
        <div className="admin-card">
          <div className="admin-card-title-row">
            <h2>Combo món ăn</h2>
          </div>

          <p className="admin-card-sub">
            Tạo combo từ các món có sẵn trong menu (VD: Burger + Khoai + Nước).
          </p>

          {renderSearch(combosApi, "Tìm theo tên combo...")}

          <table className="admin-table">
            <thead>
              <tr>
                <th>Tên combo</th>
                <th>Thành phần</th>
                <th>Giá combo</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {combosApi.loading ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center" }}>
                    Đang tải...
                  </td>
                </tr>
              ) : combosApi.error ? (
                <tr>
                  <td
                    colSpan={4}
                    style={{ textAlign: "center", color: "crimson" }}
                  >
                    {combosApi.error}
                  </td>
                </tr>
              ) : combosApi.items.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center" }}>
                    Chưa có combo
                  </td>
                </tr>
              ) : (
                combosApi.items.map((c) => (
                  <tr key={c.id}>
                    <td>{c.name || `#${c.id}`}</td>
                    <td>
                      {Array.isArray(c.items)
                        ? c.items
                            .slice(0, 3)
                            .map(
                              (it) =>
                                it.product?.name ||
                                it.product_name ||
                                it.product_id
                            )
                            .filter(Boolean)
                            .join(", ") + (c.items.length > 3 ? ", ..." : "")
                        : "-"}
                    </td>
                    <td>{c.price ?? c.combo_price ?? "-"}</td>
                    <td>
                      <button
                        className="btn-ghost btn-xs"
                        type="button"
                        onClick={() => openEditCombo(c)}
                      >
                        Sửa
                      </button>
                      <button className="btn-ghost btn-xs" type="button">
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <Pagination
            page={combosApi.page}
            lastPage={combosApi.lastPage}
            total={combosApi.total}
            onChange={combosApi.setPage}
          />

          <button
            className="btn-primary"
            style={{ marginTop: 12 }}
            onClick={openAddCombo}
          >
            + Thêm combo mới
          </button>
        </div>
      </div>

      {/* ===================== MODAL (ADD / EDIT) ===================== */}
      <Modal
        open={!!modal}
        title={modalTitle}
        subtitle={modalSubtitle}
        onClose={closeModal}
        footer={
          <>
            <button
              type="button"
              className="btn-ghost"
              onClick={closeModal}
              disabled={saving}
            >
              Hủy
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={modalSubmit}
              disabled={saving}
            >
              {saving ? "Đang lưu..." : isEdit ? "Lưu thay đổi" : "Tạo mới"}
            </button>
          </>
        }
      >
        {formError ? <div className="admin-alert error">{formError}</div> : null}
        {modalBody()}
      </Modal>

      {/* ===================== CSS QUICK ===================== */}
      <style>{`
        .admin-toolbar{
          display:flex;
          gap:8px;
          align-items:center;
          margin: 10px 0 12px;
        }

        /* ✅ thanh tìm kiếm trắng, giữ viền hiện có */
        .admin-search-input{
          background: #fff !important;
          color: inherit;
        }

        .admin-pagination{
          display:flex;
          justify-content:space-between;
          align-items:center;
          margin-top:10px;
          gap:12px;
        }
        .admin-pagination-right{
          display:flex;
          align-items:center;
          gap:10px;
        }
        .admin-pagination-page{
          font-size: 13px;
          opacity: .85;
        }

        .admin-modal-overlay{
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,.25);
          display:flex;
          align-items:center;
          justify-content:center;
          z-index: 9999;
          padding: 16px;
        }
        .admin-modal-card{
          width: min(860px, 96vw);
          max-height: 88vh;
          overflow: auto;
          background: #fff;
          border-radius: 18px;
          box-shadow: 0 18px 60px rgba(0,0,0,.2);
          border: 1px solid rgba(255,140,0,.25);
        }
        .admin-modal-header{
          padding: 16px 18px;
          display:flex;
          align-items:flex-start;
          justify-content:space-between;
          border-bottom: 1px solid rgba(0,0,0,.06);
        }
        .admin-modal-title{
          margin:0;
          font-size: 20px;
        }
        .admin-modal-sub{
          margin:6px 0 0;
          font-size: 13px;
          opacity: .7;
        }
        .admin-modal-body{
          padding: 16px 18px;
        }
        .admin-modal-footer{
          padding: 14px 18px;
          display:flex;
          justify-content:flex-end;
          gap:10px;
          border-top: 1px solid rgba(0,0,0,.06);
        }

        .admin-alert.error{
          background: #ffe8ea;
          border: 1px solid #ffb6bf;
          color: #b00020;
          padding: 10px 12px;
          border-radius: 12px;
          margin-bottom: 12px;
          white-space: pre-line;
        }

        .admin-combo-item-row{
          display:flex;
          gap:8px;
          align-items:center;
          margin-bottom: 8px;
        }
      `}</style>
    </O_S_BLayout>
  );
};

export default OwnerStoresPage;
