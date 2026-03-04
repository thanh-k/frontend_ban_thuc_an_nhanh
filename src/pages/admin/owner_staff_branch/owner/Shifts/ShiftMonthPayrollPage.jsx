import React, { useEffect, useMemo, useState } from "react";
import { apiClient } from "../../../../../api/client";
import O_S_BLayout from "../../../../../components/admin/owner_staff_branch/O_S_BLayout";

/* ================= UTIL ================= */
const currentMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

const money = (n) => (Number(n) || 0).toLocaleString("vi-VN") + "đ";

/* ================= BUILD HTML (GIỐNG HÓA ĐƠN) ================= */
const buildPayslipHtml = (r, month) => `
<!doctype html>
<html>
<head>
<meta charset="utf-8"/>
<title>Phiếu lương ${r.full_name}</title>
<style>
  body{font-family:Arial,sans-serif;padding:24px;color:#111}
  .row{display:flex;justify-content:space-between}
  h1{font-size:18px;margin:0}
  .muted{color:#666;font-size:13px}
  table{width:100%;border-collapse:collapse;margin-top:12px}
  td{padding:8px;border-bottom:1px solid #eee}
  .box{border:1px solid #eee;border-radius:10px;padding:12px}
  .total{font-weight:700}
  @media print{button{display:none} body{padding:0}}
</style>
</head>
<body>

<div class="row">
  <div>
    <h1>FAST FOOD – PHIẾU LƯƠNG</h1>
    <div class="muted">Tháng: <b>${month}</b></div>
  </div>
  <div style="text-align:right">
    <div><b>${r.full_name}</b></div>
    <div class="muted">Vai trò: ${r.role_label}</div>
  </div>
</div>

<div style="height:12px"></div>

<div class="box">
  <table>
    <tr><td>Tổng giờ</td><td style="text-align:right">${r.total_hours}</td></tr>
    <tr><td>Số ca</td><td style="text-align:right">${r.total_shifts}</td></tr>
    <tr><td>Full-time ngày</td><td style="text-align:right">${r.fulltime_days}</td></tr>
    <tr class="total">
      <td>Tổng lương</td>
      <td style="text-align:right">${money(r.total_salary)}</td>
    </tr>
  </table>
</div>

<div style="margin-top:14px">
  <button onclick="window.print()">In / Lưu PDF</button>
</div>

</body>
</html>
`;

const openPrintWindow = (html) => {
  const w = window.open("", "_blank", "width=900,height=700");
  if (!w) {
    alert("Trình duyệt đang chặn popup.");
    return;
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
  w.focus();
};

/* ================= PAGE ================= */
const ShiftMonthPayrollPage = () => {
  const [month, setMonth] = useState(currentMonth());
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [busyAll, setBusyAll] = useState(false);
  const [error, setError] = useState("");

  /* ===== LOAD USERS ===== */
  const loadUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiClient.get("/admin/payroll/users");
      setRows(res.data?.data || []);
    } catch {
      setError("Không tải được danh sách nhân sự.");
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  /* ===== CALC ONE ===== */
  const calcOne = async (user_id) => {
    try {
      setBusyId(user_id);
      const res = await apiClient.post("/admin/payroll/calc-user", { user_id, month });
      setRows((prev) =>
        prev.map((r) => (r.user_id === user_id ? { ...r, ...res.data } : r))
      );
    } catch {
      alert("Không tính được lương nhân sự này.");
    } finally {
      setBusyId(null);
    }
  };

  /* ===== CALC ALL ===== */
  const calcAll = async () => {
    try {
      setBusyAll(true);
      const res = await apiClient.get(`/admin/payroll/month?month=${month}`);
      setRows(res.data?.data || []);
    } catch {
      alert("Không tính được lương toàn bộ.");
    } finally {
      setBusyAll(false);
    }
  };

  /* ===== PRINT ONE (HTML) ===== */
  const printOne = (user_id) => {
    const r = rows.find((x) => x.user_id === user_id);
    if (!r || !r.calculated) return;
    openPrintWindow(buildPayslipHtml(r, month));
  };

  /* ===== PRINT ALL (HTML) ===== */
  const printAll = () => {
    rows
      .filter((r) => r.calculated)
      .forEach((r, i) => {
        setTimeout(() => {
          openPrintWindow(buildPayslipHtml(r, month));
        }, i * 300);
      });
  };

  /* ===== UI ===== */
  const total = useMemo(
    () =>
      rows.filter((r) => r.calculated).reduce((s, r) => s + (Number(r.total_salary) || 0), 0),
    [rows]
  );

  return (
    <O_S_BLayout title="Tính lương theo tháng">
      <div className="admin-card">
        <div className="flex-between">
          <div>
            <h2>Bảng lương theo tháng</h2>
            <div>Tổng chi: <b>{money(total)}</b></div>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <input
              type="month"
              className="admin-input"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              style={{ width: 160 }}
            />
            <button className="btn-ghost" onClick={loadUsers}>Tải lại</button>
            <button className="btn-primary" onClick={calcAll}>
              Tính lương toàn bộ
            </button>
            <button className="btn-primary" onClick={printAll}>
              In toàn bộ
            </button>
          </div>
        </div>

        {error && <div className="form-alert form-alert-error">{error}</div>}

        <table className="admin-table" style={{ marginTop: 16 }}>
          <thead>
            <tr>
              <th>Nhân sự</th>
              <th>Vai trò</th>
              <th>Tổng giờ</th>
              <th>Số ca</th>
              <th>Full-time ngày</th>
              <th>Lương</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7}>Đang tải...</td></tr>
            ) : rows.map((r) => (
              <tr key={r.user_id}>
                <td><b>{r.full_name}</b></td>
                <td>{r.role_label}</td>
                <td>{r.calculated ? r.total_hours : "—"}</td>
                <td>{r.calculated ? r.total_shifts : "—"}</td>
                <td>{r.calculated ? r.fulltime_days : "—"}</td>
                <td><b>{r.calculated ? money(r.total_salary) : "—"}</b></td>
                <td style={{ display: "flex", gap: 6 }}>
                  <button
                    className="btn-sm btn-ghost"
                    onClick={() => calcOne(r.user_id)}
                    disabled={busyId === r.user_id}
                  >
                    {busyId === r.user_id ? "Đang tính..." : "Tính lương"}
                  </button>

                  {r.calculated && (
                    <button
                      className="btn-sm btn-primary"
                      onClick={() => printOne(r.user_id)}
                    >
                      In
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ marginTop: 12, fontSize: 12, opacity: 0.7 }}>
          * STAFF 40k/giờ, BRANCH 50k/giờ, FULLTIME +100k/ngày.
        </div>
      </div>
    </O_S_BLayout>
  );
};

export default ShiftMonthPayrollPage;
