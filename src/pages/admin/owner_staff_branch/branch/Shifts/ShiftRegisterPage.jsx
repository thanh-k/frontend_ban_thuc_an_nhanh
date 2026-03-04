import React, { useEffect, useMemo, useState } from "react";
import O_S_BLayout from "../../../../../components/admin/owner_staff_branch/O_S_BLayout";
import { apiClient } from "../../../../../api/client";
import { useAuth } from "../../../../../components/admin/context/AuthContext";

/* ================= utils ================= */
const toISO = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(
    x.getDate()
  ).padStart(2, "0")}`;
};

const startOfWeekMonday = (date = new Date()) => {
  const d = new Date(date);
  const day = d.getDay(); // 0 Sun .. 6 Sat
  const diff = (day === 0 ? -6 : 1) - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
};

const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

/* ================= page ================= */
export default function ShiftRegisterPage() {
  const { user } = useAuth();
  const branchId = user?.branch_id ?? user?.branch?.id ?? null;

  /* ===== tuần sau ===== */
  const nextWeekStart = useMemo(() => addDays(startOfWeekMonday(), 7), []);

  const days = useMemo(
    () =>
      Array.from({ length: 7 }).map((_, i) => {
        const d = addDays(nextWeekStart, i);
        return {
          date: toISO(d),
          label: d.toLocaleDateString("vi-VN", {
            weekday: "short",
            day: "2-digit",
            month: "2-digit",
          }),
        };
      }),
    [nextWeekStart]
  );

  /* ===== state ===== */
  const [shifts, setShifts] = useState([]);
  const [selections, setSelections] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /* ===== load shifts ===== */
  useEffect(() => {
    const run = async () => {
      try {
        const res = await apiClient.get("/shifts");

        // ✅ chấp mọi kiểu response: {data:[...]} hoặc [...]
        const list = Array.isArray(res.data?.data)
          ? res.data.data
          : Array.isArray(res.data)
          ? res.data
          : [];

        // ✅ lọc shift có id hợp lệ
        const safe = list.filter((s) => Number.isInteger(Number(s?.id)));

        setShifts(safe);
      } catch {
        setShifts([]);
      }
    };
    run();
  }, []);

  /* ===== init selections ===== */
  useEffect(() => {
    const init = {};
    days.forEach((d) => (init[d.date] = ""));
    setSelections(init);
  }, [days]);

  /* ===== load existing registrations ===== */
  useEffect(() => {
    const run = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get(`/shifts/my-week?week_start=${toISO(nextWeekStart)}`);

        const list = Array.isArray(res.data?.data) ? res.data.data : [];

        const next = {};
        days.forEach((d) => (next[d.date] = ""));

        // ✅ backend trả: { work_date, shift: {id, code} }
        list.forEach((r) => {
          const date = r?.work_date || r?.date; // support cả 2
          const sid = r?.shift?.id ?? r?.shift_id;
          const n = Number(sid);
          if (date && Number.isInteger(n)) next[date] = n;
        });

        setSelections(next);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [nextWeekStart, days]);

  /* ===== submit ===== */
  const handleSubmit = async () => {
  setError("");
  setSuccess("");

  const items = Object.entries(selections)
    .filter(([, v]) => Number.isInteger(Number(v)));

  if (!items.length) {
    setError("Chưa chọn ca nào");
    return;
  }

  setSubmitting(true);
  try {
    for (const [date, shift_id] of items) {
      await apiClient.post("/shifts/register", {
        branch_id: Number(branchId),
        shift_id: Number(shift_id),
        work_date: date,
        week_start: toISO(nextWeekStart), // 👈 GỬI MỐC TUẦN
      });
    }

    setSuccess("✅ Đăng ký ca tuần sau thành công");
  } catch (e) {
    setError(e?.response?.data?.message || "Đăng ký thất bại");
  } finally {
    setSubmitting(false);
  }
};


  return (
    <O_S_BLayout title="Đăng ký ca tuần sau">
      <div className="admin-card" style={{ background: "#fff", border: "1px solid #eee" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <div>
            <h2 style={{ margin: 0 }}>Đăng ký ca (Tuần sau)</h2>
            <div style={{ opacity: 0.85, marginTop: 6 }}>
              {toISO(nextWeekStart)} → {toISO(addDays(nextWeekStart, 6))}
            </div>
            <div style={{ marginTop: 6, opacity: 0.85 }}>
              Chỉ được đăng ký ca cho TUẦN SAU (Thứ 2 → Chủ nhật).
            </div>
          </div>

          <button className="btn-primary" onClick={handleSubmit} disabled={loading || submitting}>
            {submitting ? "Đang gửi..." : "Gửi đăng ký"}
          </button>
        </div>

        {error && <div className="form-alert form-alert-error" style={{ marginTop: 12 }}>{error}</div>}
        {success && <div className="form-alert form-alert-success" style={{ marginTop: 12 }}>{success}</div>}

        <div style={{ marginTop: 16 }}>
          {loading ? (
            <div>Đang tải...</div>
          ) : (
            <table className="admin-table" style={{ width: "100%" }}>
              <thead>
                <tr>
                  <th>Ngày</th>
                  <th>Ca</th>
                </tr>
              </thead>
              <tbody>
                {days.map((d) => (
                  <tr key={d.date}>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <b>{d.label}</b>
                      <div style={{ opacity: 0.75 }}>{d.date}</div>
                    </td>
                    <td>
                      <select
                        className="admin-select"
                        value={selections[d.date] || ""}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          setSelections((p) => ({
                            ...p,
                            [d.date]: Number.isInteger(v) && v > 0 ? v : "",
                          }));
                        }}
                      >
                        <option value="">-- Chọn ca --</option>
                        {shifts.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.code}
                          </option>
                        ))}
                      </select>

                      {shifts.length === 0 && (
                        <div style={{ marginTop: 6, fontSize: 12, color: "#b45309" }}>
                          ⚠️ Không tải được danh sách ca (/shifts). Kiểm tra API trả về có id không.
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </O_S_BLayout>
  );
}
