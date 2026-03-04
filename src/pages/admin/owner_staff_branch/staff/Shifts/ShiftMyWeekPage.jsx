import React, { useEffect, useMemo, useState } from "react";
import O_S_BLayout from "../../../../../components/admin/owner_staff_branch/O_S_BLayout";
import { apiClient } from "../../../../../api/client";

/* ================= utils ================= */
const toISO = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(
    x.getDate()
  ).padStart(2, "0")}`;
};


function startOfWeekMonday(date = new Date()) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day === 0 ? -6 : 1) - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}
function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

const shiftLabel = (code) => {
  if (!code) return "—";
  if (code === "S1") return "Ca 1";
  if (code === "S2") return "Ca 2";
  if (code === "S3") return "Ca 3";
  if (code === "FULLTIME") return "Full-time";
  return code;
};

/* ================= page ================= */
const ShiftMyWeekPage = () => {
  const [weekStart, setWeekStart] = useState(() =>
    startOfWeekMonday(new Date())
  );
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  const days = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const d = addDays(weekStart, i);
      return {
        date: toISO(d),
        label: d.toLocaleDateString("vi-VN", {
          weekday: "short",
          day: "2-digit",
          month: "2-digit",
        }),
      };
    });
  }, [weekStart]);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiClient.get(
        `/shifts/my-week?week_start=${toISO(weekStart)}`
      );
      const data = Array.isArray(res.data?.data)
        ? res.data.data
        : [];
      setItems(data);
    } catch (e) {
      setError("Không tải được lịch tuần.");
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekStart]);

  /* ✅ MAP ĐÚNG THEO BACKEND */
  const mapByDate = useMemo(() => {
    const m = {};
    items.forEach((x) => {
      if (x?.work_date) {
        const key = x.work_date.slice(0, 10); 
        m[key] = x;
      }
    });
    return m;
  }, [items]);



  return (
    <O_S_BLayout title="Lịch làm của tôi (Theo tuần)">
      <div className="admin-card">
        <div className="flex-between">
          <div>
            <h2>Lịch tuần</h2>
            <div>
              Tuần bắt đầu: <b>{toISO(weekStart)}</b>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <button
              className="btn-ghost"
              onClick={() => setWeekStart(addDays(weekStart, -7))}
            >
              ← Tuần trước
            </button>
            <button
              className="btn-ghost"
              onClick={() =>
                setWeekStart(startOfWeekMonday(new Date()))
              }
            >
              Tuần này
            </button>
            <button
              className="btn-ghost"
              onClick={() => setWeekStart(addDays(weekStart, 7))}
            >
              Tuần sau →
            </button>
          </div>
        </div>

        {error && (
          <div className="form-alert form-alert-error" style={{ marginTop: 12 }}>
            {error}
          </div>
        )}

        <div style={{ marginTop: 16 }}>
          {loading ? (
            <div>Đang tải...</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Ngày</th>
                  <th>Ca</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {days.map((d) => {
                  const row = mapByDate[d.date];

                  return (
                    <tr key={d.date}>
                      <td>
                        <b>{d.label}</b>
                        <div style={{ opacity: 0.7 }}>{d.date}</div>
                      </td>
                      <td>{shiftLabel(row?.shift?.code)}</td>
                      <td>{row?.status ?? "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </O_S_BLayout>
  );
};

export default ShiftMyWeekPage;
