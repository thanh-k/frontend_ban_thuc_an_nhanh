import React from "react";
import PageHeader from "../../components/client/common/PageHeader";
import { apiClient } from "../../api/client";

// ✅ Phone: 10 số, bắt đầu bằng 0
const isValidPhone = (phone) => /^0\d{9}$/.test(phone);

// ✅ Email theo mô tả của bạn:
// - bắt đầu bằng chữ hoặc số
// - có @
// - domain: gmail | email | outlook | yahoo | icloud | hotmail (bạn có thể thêm)
// - kết thúc .com
const isValidEmail = (email) =>
  /^[a-zA-Z0-9][a-zA-Z0-9._%+-]*@(gmail|email|outlook|yahoo|icloud|hotmail)\.com$/.test(
    email
  );

const ContactPage = () => {
  const [form, setForm] = React.useState({
    name: "",
    phone: "",
    email: "",
    subject: "",
    type: "general",
    message: "",
  });

  const [loading, setLoading] = React.useState(false);
  const [success, setSuccess] = React.useState("");
  const [error, setError] = React.useState("");

  const setField = (key, val) => {
    setSuccess("");
    setError("");
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  // ✅ chỉ cho nhập số, max 10 ký tự
  const onPhoneChange = (e) => {
    const onlyDigits = (e.target.value || "").replace(/\D/g, "").slice(0, 10);
    setField("phone", onlyDigits);
  };

  // ✅ email: chỉ trim (không ép lowercase nếu bạn không muốn)
  const onEmailChange = (e) => {
    setField("email", e.target.value);
  };

  const validateClient = () => {
    const name = form.name.trim();
    const phone = form.phone.trim();
    const email = form.email.trim();
    const message = form.message.trim();

    if (!name) return "Vui lòng nhập họ và tên.";
    if (!message) return "Vui lòng nhập nội dung liên hệ.";

    // Phone
    if (!isValidPhone(phone)) {
      return "Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0. (VD: 0912345678)";
    }

    // Email: nếu có nhập thì mới validate
    if (email && !isValidEmail(email)) {
      return "Email không hợp lệ. Ví dụ đúng: abc123@gmail.com (kết thúc .com)";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errMsg = validateClient();
    if (errMsg) {
      setError(errMsg);
      return;
    }

    setLoading(true);
    setSuccess("");
    setError("");

    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null,
        subject: form.subject.trim() || null,
        type: form.type,
        message: form.message.trim(),
      };

      await apiClient.post("/contact", payload);

      setSuccess("Đã gửi liên hệ. Chúng tôi sẽ phản hồi sớm nhất!");
      setForm({
        name: "",
        phone: "",
        email: "",
        subject: "",
        type: "general",
        message: "",
      });
    } catch (err) {
      console.error(err);

      const status = err?.response?.status;
      const msg =
        err?.response?.data?.message ||
        (status === 429
          ? "Bạn gửi quá nhanh. Vui lòng thử lại sau ít giây."
          : "Gửi liên hệ thất bại. Vui lòng thử lại.");

      const errorsObj = err?.response?.data?.errors;
      if (errorsObj && typeof errorsObj === "object") {
        const firstField = Object.keys(errorsObj)[0];
        const firstMsg = errorsObj[firstField]?.[0];
        setError(firstMsg || msg);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page page-contact">
      <div className="container">
        <PageHeader
          title="Liên hệ Fast Food Restaurant"
          subtitle="Gửi cho chúng tôi phản hồi hoặc yêu cầu, chúng tôi sẽ phản hồi sớm nhất có thể."
        />

        <div className="contact-layout">
          <div className="contact-info">
            <h2>Thông tin liên hệ</h2>
            <p>Địa chỉ: 123 Đường Ẩm Thực, Quận Trung Tâm, TP. HCM</p>
            <p>Hotline: 0123 456 789</p>
            <p>Email: info@fastfood.vn</p>
            <p>Giờ mở cửa: 10:00 – 22:00 (Thứ 2 – Chủ nhật)</p>
            <div className="contact-map-placeholder">Bản đồ Google Map (có thể nhúng sau)</div>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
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
              <input
                type="text"
                placeholder="Họ và tên *"
                required
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
              />

              <input
                type="tel"
                placeholder="Số điện thoại * (VD: 0912345678)"
                required
                inputMode="numeric"
                value={form.phone}
                onChange={onPhoneChange}
              />
            </div>

            <div className="form-row">
              <input
                type="text"
                placeholder="Email (VD: abc123@gmail.com)"
                value={form.email}
                onChange={onEmailChange}
              />
              <input
                type="text"
                placeholder="Chủ đề"
                value={form.subject}
                onChange={(e) => setField("subject", e.target.value)}
              />
            </div>

            <div className="form-row">
              <div className="select-theme">
                <select value={form.type} onChange={(e) => setField("type", e.target.value)}>
                  <option value="general">Liên hệ chung</option>
                  <option value="booking">Đặt bàn / đặt tiệc</option>
                  <option value="complaint">Khiếu nại</option>
                  <option value="feedback">Góp ý</option>
                  <option value="partnership">Hợp tác</option>
                </select>
              </div>
            </div>

            <textarea
              rows="4"
              placeholder="Nội dung liên hệ *"
              required
              value={form.message}
              onChange={(e) => setField("message", e.target.value)}
            />

            <button type="submit" className="btn-primary btn-full" disabled={loading}>
              {loading ? "Đang gửi..." : "Gửi liên hệ"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default ContactPage;
