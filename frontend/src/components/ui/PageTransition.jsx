import { Outlet, useLocation } from "react-router-dom";

// Remounts on navigation so each page plays its entrance animation.
const PageTransition = () => {
    const { pathname } = useLocation();

    return (
        <div className="page-transition" key={pathname}>
            <Outlet />
        </div>
    );
};

export default PageTransition;
