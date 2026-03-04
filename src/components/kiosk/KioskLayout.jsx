import React from "react";
import { Outlet } from "react-router-dom";
import KioskHeader from "./KioskHeader";

const KioskLayout = () => {
  return (
    <div className="kiosk-shell">
      <KioskHeader />
      <main className="kiosk-main">
        <Outlet />
      </main>
    </div>
  );
};

export default KioskLayout;
