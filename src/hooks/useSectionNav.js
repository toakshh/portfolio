import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/*
 * Scrolls to a home-page section. From any other route it navigates home
 * first; Home picks the hash up and scrolls once its sections exist.
 */
const useSectionNav = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  return useCallback(
    (id) => {
      if (pathname !== "/") {
        navigate(id === "home" ? "/" : `/#${id}`);
        return;
      }
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    },
    [pathname, navigate]
  );
};

export default useSectionNav;
