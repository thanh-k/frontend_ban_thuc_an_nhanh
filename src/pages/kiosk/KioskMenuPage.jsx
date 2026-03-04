// src/pages/kiosk/KioskMenuPage.jsx
import React from "react";
import MenuPage from "../client/MenuPage";

const KioskMenuPage = () => {
  return <MenuPage basePath="/kiosk" viewOnly={false} showCart={true} />;
};

export default KioskMenuPage;
