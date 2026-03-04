import React from "react";

const toInputDateTime = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

const fromInputDateTime = (v) => {
  if (!v) return null;
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
};

const formatMoney = (n) =>
  (Number(n) || 0).toLocaleString("vi-VN", { maximumFractionDigits: 0 });

const CouponForm = ({
  initial,
  onSubmit,
  submitting,
  submitText = "Lưu",
}) => {
  const [form, setForm] = React.useState(() => ({
    code: initial?.code || "",
    title: initial?.title || "",
    description: initial?.description || "",

    discount_type: initial?.discount_type || "fixed", // fixed|percent
    discount_value: initial?.discount_value ?? 0,

    min_order_total: initial?.min_order_total ?? 0,
    max_order_total: initial?.max_order_total ?? "",

    usage_limit: initial?.usage_limit ?? 0,

    start_at: toInputDateTime(initial?.start_at),
    end_at: toInputDateTime(initial?.end_at),

    is_active: initial?.is_active ?? true,
  }));

  React.useEffect(() => {
    // khi load detail xong
    if (!initial) return;
    setForm({
      code: initial.code || "",
      title: initial.title || "",
      description: initial.description || "",
      discount_type: initial.discount_type || "fixed",
      discount_value: initial.discount_value ?? 0,
      min_order_total: initial.min_order_total ?? 0,
      max_order_total:
        initial.max_order_total === null || initial.max_order_total === undefined
          ? ""
          : initial.max_order_total,
      usage_limit: initial.usage_limit ?? 0,
      start_at: toInputDateTime(initial.start_at),
      end_at: toInputDateTime(initial.end_at),
      is_active: initial.is_active ?? true,
    });
  }, [initial]);

  const setField = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const validate = () => {
    if (!form.code.trim()) return "Vui lòng nhập mã (code).";
    if (!/^[A-Za-z0-9_-]+$/.test(form.code.trim()))
      return "Mã chỉ gồm chữ/số/_/- (không dấu cách).";
    if (!form.discount_value || Number(form.discount_value) < 1)
      return "Giá trị giảm phải >= 1.";

    if (form.discount_type === "percent" && Number(form.discount_value) > 100)
      return "Giảm % tối đa 100.";

    const min = Number(form.min_order_total || 0);
    const max =
      form.max_order_total === "" ? null : Number(form.max_order_total);

    if (max !== null && max < min)
      return "Điều kiện max (<=) phải >= min (>=).";

    return "";
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const err = validate();
    if (err) return alert(err);

    const payload = {
      code: form.code.trim().toUpperCase(),
      title: form.title?.trim() || null,
      description: form.description?.trim() || null,

      discount_type: form.discount_type,
      discount_value: Number(form.discount_value),

      min_order_total: Number(form.min_order_total || 0),
      max_order_total:
        form.max_order_total === "" ? null : Number(form.max_order_total),

      usage_limit: Number(form.usage_limit || 0),

      start_at: fromInputDateTime(form.start_at),
      end_at: fromInputDateTime(form.end_at),

      is_active: !!form.is_active,
    };

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="admin-card" style={{ padding: 18 }}>
      <div className="admin-form-grid">
        <div className="admin-form-field">
          <label>Mã (CODE) *</label>
          <input
            value={form.code}
            onChange={(e) => setField("code", e.target.value)}
            placeholder="VD: SALE20K"
          />
          <small style={{ opacity: 0.75 }}>
            Gợi ý: chỉ chữ/số/_/-
          </small>
        </div>

        <div className="admin-form-field">
          <label>Tiêu đề</label>
          <input
            value={form.title}
            onChange={(e) => setField("title", e.target.value)}
            placeholder="VD: Giảm 20K"
          />
        </div>

        <div className="admin-form-field admin-form-field-full">
          <label>Mô tả</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setField("description", e.target.value)}
            placeholder="VD: Áp dụng cho đơn <= 200.000đ, số lượng 20..."
          />
        </div>

        <div className="admin-form-field">
          <label>Loại giảm *</label>
          <select
            value={form.discount_type}
            onChange={(e) => setField("discount_type", e.target.value)}
          >
            <option value="fixed">Số tiền (VND)</option>
            <option value="percent">Phần trăm (%)</option>
          </select>
        </div>

        <div className="admin-form-field">
          <label>Giá trị giảm *</label>
          <input
            type="number"
            min="1"
            value={form.discount_value}
            onChange={(e) => setField("discount_value", e.target.value)}
            placeholder={form.discount_type === "percent" ? "VD: 10" : "VD: 20000"}
          />
          <small style={{ opacity: 0.75 }}>
            Preview:{" "}
            {form.discount_type === "percent"
              ? `${Number(form.discount_value || 0)}%`
              : `${formatMoney(form.discount_value)}đ`}
          </small>
        </div>

        <div className="admin-form-field">
          <label>Điều kiện đơn tối thiểu (&gt;=)</label>
          <input
            type="number"
            min="0"
            value={form.min_order_total}
            onChange={(e) => setField("min_order_total", e.target.value)}
            placeholder="VD: 0"
          />
        </div>

        <div className="admin-form-field">
          <label>Điều kiện đơn tối đa (&lt;=)</label>
          <input
            type="number"
            min="0"
            value={form.max_order_total}
            onChange={(e) => setField("max_order_total", e.target.value)}
            placeholder="VD: 200000"
          />
        </div>

        <div className="admin-form-field">
          <label>Số lượng áp dụng (usage_limit)</label>
          <input
            type="number"
            min="0"
            value={form.usage_limit}
            onChange={(e) => setField("usage_limit", e.target.value)}
            placeholder="0 = không giới hạn"
          />
        </div>

        <div className="admin-form-field">
          <label>Trạng thái</label>
          <select
            value={form.is_active ? "1" : "0"}
            onChange={(e) => setField("is_active", e.target.value === "1")}
          >
            <option value="1">Đang bật</option>
            <option value="0">Đang tắt</option>
          </select>
        </div>

        <div className="admin-form-field">
          <label>Ngày bắt đầu</label>
          <input
            type="datetime-local"
            value={form.start_at}
            onChange={(e) => setField("start_at", e.target.value)}
          />
        </div>

        <div className="admin-form-field">
          <label>Ngày kết thúc</label>
          <input
            type="datetime-local"
            value={form.end_at}
            onChange={(e) => setField("end_at", e.target.value)}
          />
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 16 }}>
        <button className="btn-outline" type="button" disabled={submitting}
          onClick={() => window.history.back()}>
          Huỷ
        </button>
        <button className="btn-primary" disabled={submitting} type="submit">
          {submitting ? "Đang lưu..." : submitText}
        </button>
      </div>
    </form>
  );
};

export default CouponForm;
