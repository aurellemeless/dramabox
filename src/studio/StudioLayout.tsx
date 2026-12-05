import { NavLink, Outlet } from "react-router";
import { theme } from "./theme";
import { CssBaseline, ThemeProvider } from "@mui/material";

const StudioLayout = () => {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <div className="layout-base">
             <div className="left-menu">
                <div> DramIA Studio</div>
                <nav className="menu" aria-label="Studio">
                    <NavLink to="/studio" end><div className="menu-item">catalogue</div></NavLink>
                    <NavLink to="/studio/programmation"><div className="menu-item">programmation</div></NavLink>
                    <NavLink to="/"> <div className="menu-item">Voir site</div></NavLink>
                    <div className="menu-item">Infos utilisateur</div>
                </nav>
            </div>
            <main className="content">
                <Outlet />
            </main>  
        </div>
        </ThemeProvider>
    );
}

export default StudioLayout;