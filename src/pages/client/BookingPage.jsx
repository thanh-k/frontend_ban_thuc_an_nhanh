// src/pages/client/BookingPage.jsx
import React from "react";
import PageHeader from "../../components/client/common/PageHeader";
import { apiClient } from "../../api/client";

const BookingPage = () => {
  const [branches, setBranches] = React.useState([]);

  const [form, setForm] = React.useState({
    customer_name: "",
    phone: "",
    email: "",
    branch_id: "",
    reserve_date: "",
    reserve_time: "",
    guest_count: 2,
    service_type: "dine_in", // dine_in | party
    table_type: "",          // regular | vip
    note: "",
  });

  const [loadingBranches, setLoadingBranches] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  const [success, setSuccess] = React.useState("");
  const [error, setError] = React.useState("");

  const [availability, setAvailability] = React.useState(null);
  const [checkingAvail, setCheckingAvail] = React.useState(false);
  const [fieldErrors, setFieldErrors] = React.useState({});

  // ===== CHECK AVAILABILITY (PUBLIC) =====
  React.useEffect(() => {
    const run = async () => {
      // chỉ check khi ăn tại bàn và đủ thông tin
      if (form.service_type !== "dine_in") {
        setAvailability(null);
        return;
      }
      if (!form.branch_id || !form.reserve_date || !form.reserve_time || !form.guest_count || !form.table_type) {
        setAvailability(null);
        return;
      }

      setCheckingAvail(true);
      try {
        const res = await apiClient.get(`/branches/${form.branch_id}/availability`, {
          params: {
            date: form.reserve_date,
            time: form.reserve_time,
            guest_count: Number(form.guest_count),
            table_type: form.table_type,
          },
        });
        setAvailability(res.data?.data || null);
      } catch (e) {
        // im lặng để không làm khách hoang mang (chỉ hiện khi submit)
        setAvailability(null);
      } finally {
        setCheckingAvail(false);
      }
    };

    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.branch_id, form.reserve_date, form.reserve_time, form.guest_count, form.table_type, form.service_type]);

  const setField = (key, val) => {
    setSuccess("");
    setError("");
    setFieldErrors((prev) => ({ ...prev, [key]: "" }));
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  React.useEffect(() => {
    const fetchBranches = async () => {
      setLoadingBranches(true);
      setError("");
      try {
        const res = await apiClient.get("/branches");
        const list = res.data?.data || res.data || [];
        setBranches(Array.isArray(list) ? list : []);
      } catch (e) {
        console.error(e);
        setError("Không tải được danh sách chi nhánh.");
      } finally {
        setLoadingBranches(false);
      }
    };
    fetchBranches();
  }, []);

  const clientValidateLight = () => {
    if (!form.customer_name.trim()) return "Vui lòng nhập họ và tên.";
    if (!form.phone.trim()) return "Vui lòng nhập số điện thoại.";
    if (!form.branch_id) return "Vui lòng chọn chi nhánh.";
    if (!form.reserve_date) return "Vui lòng chọn ngày đặt.";
    if (!form.reserve_time) return "Vui lòng chọn giờ đặt.";
    if (!Number(form.guest_count) || Number(form.guest_count) < 1)
      return "Số lượng khách phải >= 1.";

    // ✅ chỉ bắt table_type khi dine_in
    if (form.service_type === "dine_in" && !form.table_type)
      return "Vui lòng chọn loại bàn (VIP / thường).";

    // ✅ chỉ bắt bàn khi dine_in

    return "";
  };

  const parse422Errors = (err) => {
    const errorsObj = err?.response?.data?.errors;
    if (!errorsObj || typeof errorsObj !== "object") return null;

    const next = {};
    Object.keys(errorsObj).forEach((k) => {
      const arr = errorsObj[k];
      next[k] = Array.isArray(arr) ? arr[0] : String(arr || "");
    });
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess("");
    setError("");
    setFieldErrors({});

    const lightMsg = clientValidateLight();
    if (lightMsg) {
      setError(lightMsg);
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        branch_id: Number(form.branch_id),
        customer_name: form.customer_name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null,
        reserve_date: form.reserve_date,
        reserve_time: form.reserve_time,
        guest_count: Number(form.guest_count || 1),
        service_type: form.service_type,

        // ✅ party => null
        table_type: form.service_type === "dine_in" ? form.table_type : null,

        note: form.note.trim() || null,

        // ✅ party => null
      };

      await apiClient.post("/reservations", payload);

      setSuccess("Đã gửi yêu cầu. Nhà hàng sẽ gọi xác nhận sớm nhất!");
      setForm({
        customer_name: "",
        phone: "",
        email: "",
        branch_id: "",
            reserve_date: "",
        reserve_time: "",
        guest_count: 2,
        service_type: "dine_in",
        table_type: "",
        note: "",
      });
    } catch (err) {
      console.error(err);

      const status = err?.response?.status;
      const baseMsg =
        err?.response?.data?.message ||
        (status === 429
          ? "Bạn gửi quá nhanh. Vui lòng thử lại sau ít giây."
          : "Gửi yêu cầu thất bại. Vui lòng thử lại.");

      const fe = parse422Errors(err);
      if (status === 422 && fe) {
        setFieldErrors(fe);
        const firstKey = Object.keys(fe)[0];
        setError(fe[firstKey] || baseMsg);
      } else {
        setError(baseMsg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const FieldError = ({ name }) =>
    fieldErrors?.[name] ? (
      <div className="form-field-error" style={{ marginTop: 6 }}>
        {fieldErrors[name]}
      </div>
    ) : null;

  return (
    <section className="page page-booking">
      <div className="container">
        <PageHeader
          title="Đặt bàn tại Fast Food Restaurant"
          subtitle="Điền thông tin dưới đây để đặt bàn. Nhà hàng sẽ gọi lại xác nhận."
        />

        <form className="booking-form" onSubmit={handleSubmit}>
          {success && (
            <div className="form-alert form-alert-success" style={{ marginBottom: 10 }}>
              {success}
            </div>
          )}
          {error && (
            <div className="form-alert form-alert-error" style={{ marginBottom: 10 }}>
              {error}
            </div>
          )}

          <div className="form-row">
            <div style={{ flex: 1 }}>
              <input
                type="text"
                placeholder="Họ và tên *"
                value={form.customer_name}
                onChange={(e) => setField("customer_name", e.target.value)}
                required
              />
              <FieldError name="customer_name" />
            </div>

            <div style={{ flex: 1 }}>
              <input
                type="tel"
                placeholder="Số điện thoại *"
                value={form.phone}
                onChange={(e) => setField("phone", e.target.value)}
                inputMode="numeric"
                required
              />
              <FieldError name="phone" />
            </div>
          </div>

          <div className="form-row">
            <div style={{ flex: 1 }}>
              <input
                type="email"
                placeholder="Email (vd: abc@gmail.com)"
                value={form.email}
                onChange={(e) => setField("email", e.target.value)}
              />
              <FieldError name="email" />
            </div>

            <div style={{ flex: 1 }}>
              <select
                value={form.branch_id}
                onChange={(e) => setField("branch_id", e.target.value)}
                disabled={loadingBranches}
                required
              >
                <option value="">
                  {loadingBranches ? "Đang tải chi nhánh..." : "Chọn chi nhánh *"}
                </option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name || b.title || `Chi nhánh #${b.id}`}
                  </option>
                ))}
              </select>
              <FieldError name="branch_id" />
            </div>
          </div>

          <div className="form-row">
            <div style={{ flex: 1 }}>
              <input
                type="date"
                value={form.reserve_date}
                onChange={(e) => setField("reserve_date", e.target.value)}
                required
              />
              <FieldError name="reserve_date" />
            </div>

            <div style={{ flex: 1 }}>
              <input
                type="time"
                value={form.reserve_time}
                onChange={(e) => setField("reserve_time", e.target.value)}
                required
              />
              <FieldError name="reserve_time" />
            </div>
          </div>

          <div className="form-row">
            <div style={{ flex: 1 }}>
              <input
                type="number"
                min="1"
                placeholder="Số lượng khách *"
                value={form.guest_count}
                onChange={(e) => setField("guest_count", e.target.value)}
                required
              />
              <FieldError name="guest_count" />
            </div>

            <div style={{ flex: 1 }}>
              <select
                value={form.service_type}
                onChange={(e) => setField("service_type", e.target.value)}
              >
                <option value="dine_in">Ăn tại bàn</option>
                <option value="party">Tổ chức tiệc</option>
              </select>
              <FieldError name="service_type" />
            </div>
          </div>

          {/* table_type: chỉ cần khi dine_in */}
          <div className="form-row">
            <div style={{ flex: 1 }}>
              <select
                value={form.table_type}
                onChange={(e) => setField("table_type", e.target.value)}
                required={form.service_type === "dine_in"}
                disabled={form.service_type !== "dine_in"}
              >
                <option value="">
                  {form.service_type === "dine_in"
                    ? "Chọn loại bàn (VIP / thường) *"
                    : "Tổ chức tiệc: không cần chọn loại bàn"}
                </option>
                <option value="regular">Thường</option>
                <option value="vip">VIP</option>
              </select>
              <FieldError name="table_type" />

          {form.service_type === "dine_in" && form.branch_id && form.reserve_date && form.reserve_time && form.guest_count && form.table_type && (
            <div className="hint" style={{ marginTop: 8 }}>
              {checkingAvail ? (
                <span>Đang kiểm tra bàn trống...</span>
              ) : availability ? (
                availability.available ? (
                  <span style={{ color: "#0a7" }}>Còn chỗ ({availability.available_count} bàn phù hợp)</span>
                ) : (
                  <span style={{ color: "#d33" }}>Hết bàn trống ở khung giờ này</span>
                )
              ) : (
                <span style={{ color: "#777" }}>Chọn đủ thông tin để kiểm tra bàn trống</span>
              )}
            </div>
          )}
            </div>
          </div>
          <textarea
            rows="4"
            placeholder="Ghi chú thêm: yêu cầu chỗ ngồi, thời lượng tiệc, món đặt trước..."
            value={form.note}
            onChange={(e) => setField("note", e.target.value)}
          />
          <FieldError name="note" />

          <button type="submit" className="btn-primary btn-full" disabled={submitting}>
            {submitting ? "Đang gửi..." : "Gửi yêu cầu đặt bàn"}
          </button>
        </form>
      </div>
    </section>
  );
};

export default BookingPage;
