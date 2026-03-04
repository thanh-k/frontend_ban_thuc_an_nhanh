import React, { useEffect, useMemo, useState } from "react";
import { apiClient } from "../../../../../api/client";
import O_S_BLayout from "../../../../../components/admin/owner_staff_branch/O_S_BLayout";

const toISO = (d) => d.toISOString().slice(0, 10);

function startOfWeekMonday(date = new Date()) {
  const d = new Date(date);
  const day = d.getDay(); // 0 Sun, 1 Mon...
  const diff = (day === 0 ? -6 : 1) - day; // về thứ 2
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
  if (code === "S1") return "Ca 1 (08:00-12:00)";
  if (code === "S2") return "Ca 2 (12:00-16:00)";
  if (code === "S3") return "Ca 3 (16:00-20:00)";
  if (code === "FT") return "Full-time (08:00-17:00)";
  return code;
};

const ShiftWeekPage = () => {
  const [weekStart, setWeekStart] = useState(() => startOfWeekMonday(new Date()));
  const [branchId, setBranchId] = useState(""); // optional filter

  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);
  const [branches, setBranches] = useState([]);
  const [actingId, setActingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ✅ SỬA URL CHO KHỚP BACKEND
  const api = {
    // nếu backend chưa có /admin/branches -> dùng /branches
    branches: "/branches",
    week: (ws, bId) => `/admin/work-schedules/weekly?week_start=${ws}${bId ? `&branch_id=${bId}` : ""}`,
    approve: (id) => `/admin/work-schedules/${id}/approve`,
    complete: (id) => `/admin/work-schedules/${id}/complete`,
  };

  const loadBranches = async () => {
    try {
      const res = await apiClient.get(api.branches);
      const list = res.data?.data || res.data || [];
      setBranches(Array.isArray(list) ? list : []);
    } catch {
      // không bắt buộc, fail thì vẫn xem lịch được
    }
  };

  const loadWeek = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await apiClient.get(api.week(toISO(weekStart), branchId));
      const data = res.data?.data || res.data || [];

      // ✅ normalize để UI ăn được nhiều shape
      const normalized = Array.isArray(data)
        ? data.map((r) => ({
            id: r.id,
            date: r.work_date || r.date, // backend hay dùng work_date
            status: r.status,
            user_name: r.user?.full_name || r.user_name,
            role: r.user?.role || r.role,
            branch_name: r.branch?.name || r.branch_name,
            shift_code: r.shift?.code || r.shift_code, // backend hay trả shift object
          }))
        : [];

      setRows(normalized);
    } catch (e) {
      setError("Không tải được lịch tuần.");
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBranches();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadWeek();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekStart, branchId]);

  const doApprove = async (id) => {
    setActingId(id);
    setError("");
    setSuccess("");
    try {
      await apiClient.patch(api.approve(id));
      setSuccess("Đã duyệt ca!");
      loadWeek();
    } catch (err) {
      setError(err?.response?.data?.message || "Duyệt thất bại");
    } finally {
      setActingId(null);
    }
  };

  const doComplete = async (id) => {
    setActingId(id);
    setError("");
    setSuccess("");
    try {
      await apiClient.patch(api.complete(id));
      setSuccess("Đã complete ca!");
      loadWeek();
    } catch (err) {
      setError(err?.response?.data?.message || "Complete thất bại");
    } finally {
      setActingId(null);
    }
  };

  const grouped = useMemo(() => {
    const m = {};
    rows.forEach((r) => {
      const d = r?.date || "unknown";
      if (!m[d]) m[d] = [];
      m[d].push(r);
    });
    return m;
  }, [rows]);

  return (
    <O_S_BLayout title="Lịch làm theo tuần (Admin)">
      <div className="admin-card" style={{ background: "#fff", border: "1px solid #eee" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <div>
            <h2 style={{ margin: 0 }}>Lịch tuần + Duyệt + Complete</h2>
            <div style={{ opacity: 0.8, marginTop: 6 }}>
              Tuần bắt đầu: <b>{toISO(weekStart)}</b>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <select className="admin-select" value={branchId} onChange={(e) => setBranchId(e.target.value)}>
              <option value="">-- Tất cả chi nhánh --</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>

            <button className="btn-ghost" type="button" onClick={() => setWeekStart(addDays(weekStart, -7))}>
              ←
            </button>
            <button className="btn-ghost" type="button" onClick={() => setWeekStart(startOfWeekMonday(new Date()))}>
              Tuần này
            </button>
            <button className="btn-ghost" type="button" onClick={() => setWeekStart(addDays(weekStart, 7))}>
              →
            </button>
          </div>
        </div>

        {error && <div className="form-alert form-alert-error" style={{ marginTop: 12 }}>{error}</div>}
        {success && <div className="form-alert form-alert-success" style={{ marginTop: 12 }}>{success}</div>}

        <div style={{ marginTop: 16 }}>
          {loading ? (
            <div>Đang tải...</div>
          ) : rows.length === 0 ? (
            <div>Chưa có đăng ký ca cho tuần này.</div>
          ) : (
            Object.keys(grouped)
              .sort()
              .map((date) => (
                <div key={date} style={{ marginBottom: 18 }}>
                  <h3 style={{ margin: "10px 0" }}>{date}</h3>
                  <table className="admin-table" style={{ width: "100%" }}>
                    <thead>
                      <tr>
                        <th>Nhân sự</th>
                        <th>Chi nhánh</th>
                        <th>Ca</th>
                        <th>Trạng thái</th>
                        <th style={{ width: 240 }}>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {grouped[date].map((r) => (
                        <tr key={r.id}>
                          <td>
                            <b>{r.user_name || "N/A"}</b>
                            <div style={{ opacity: 0.75 }}>{r.role || ""}</div>
                          </td>
                          <td>{r.branch_name || "—"}</td>
                          <td>{shiftLabel(r.shift_code)}</td>
                          <td>{r.status || "—"}</td>
                          <td>
                            <div style={{ display: "flex", gap: 8 }}>
                              <button
                                className="btn-primary btn-sm"
                                type="button"
                                disabled={actingId === r.id || r.status === "approved" || r.status === "completed"}
                                onClick={() => doApprove(r.id)}
                              >
                                {actingId === r.id ? "..." : "Duyệt"}
                              </button>

                              <button
                                className="btn-ghost btn-sm"
                                type="button"
                                disabled={actingId === r.id || r.status !== "approved"}
                                onClick={() => doComplete(r.id)}
                              >
                                Complete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))
          )}
        </div>
      </div>
    </O_S_BLayout>
  );
};

export default ShiftWeekPage;
