import { useLocation, Outlet } from "react-router-dom";

export default function PageTransition({ children, className = "" }) {
  const location = useLocation();

  return (
    <div
      key={location.pathname}
      className={`route-transition ${className}`.trim()}
    >
      {children || <Outlet />}
    </div>
  );
}
