import React from "react";

const StaffToggleRow = ({ isOff, onToggle }) => {
  return (
    <div className="staff-toggle-row">
      <div className="staff-toggle-text">
        Trạng thái món:&nbsp;
        {isOff ? (
          <strong>🚫 TẠM HẾT</strong>
        ) : (
          <strong>✅ ĐANG BÁN</strong>
        )}
      </div>

      <button
        type="button"
        className={`toggle-switch ${isOff ? "is-on" : "is-off"}`}
        onClick={onToggle}
      >
        <div className="toggle-track" />
        <div className="toggle-thumb" />
      </button>
    </div>
  );
};

export default StaffToggleRow;
