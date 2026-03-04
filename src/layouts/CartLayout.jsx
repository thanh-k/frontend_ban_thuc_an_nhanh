import React from "react";
import { useLocation } from "react-router-dom";

const CartLayout = ({ children }) => {
  const { pathname } = useLocation();

  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);

  return (
    <div className="cart-layout-wrapper">
      {children}
    </div>
  );
};

export default CartLayout;
