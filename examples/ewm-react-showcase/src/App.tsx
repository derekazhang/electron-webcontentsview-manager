import type { ReactElement } from "react";
import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import { shellStyle } from "./lib/ui";
import { LeftRightPage } from "./pages/LeftRightPage.tsx";
import { PinShapePage } from "./pages/PinShapePage.tsx";
import { TabLayoutPage } from "./pages/TabLayoutPage.tsx";
import { TopBottomPage } from "./pages/TopBottomPage.tsx";

const navItems = [
  { to: "/left-right", label: "左右布局" },
  { to: "/top-bottom", label: "上下布局" },
  { to: "/pin-shape", label: "品字布局" },
  { to: "/tabs", label: "Tab布局" },
] as const;

export function App(): ReactElement {
  return (
    <main style={shellStyle}>
      <header>
        <h2 style={{ margin: "0 0 8px" }}>Electron WebContentsView Manager Demo Gallery</h2>
        <p style={{ margin: "0 0 12px", color: "#666" }}>
          顶部导航切换不同页面；每个页面都支持拖拽分隔条调整区域尺寸。
        </p>
        <nav style={{ display: "flex", gap: 8 }}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              style={({ isActive }) => ({
                textDecoration: "none",
                height: 34,
                lineHeight: "34px",
                padding: "0 12px",
                borderRadius: 8,
                border: "1px solid #ddd",
                background: isActive ? "#111827" : "#fff",
                color: isActive ? "#fff" : "#111827",
              })}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<Navigate to="/left-right" replace />} />
        <Route path="/left-right" element={<LeftRightPage />} />
        <Route path="/top-bottom" element={<TopBottomPage />} />
        <Route path="/pin-shape" element={<PinShapePage />} />
        <Route path="/tabs" element={<TabLayoutPage />} />
      </Routes>
    </main>
  );
}
