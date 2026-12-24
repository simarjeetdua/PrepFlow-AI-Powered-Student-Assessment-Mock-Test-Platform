import { useCallback, useEffect, useState } from "react";

import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

import PageTransition from "../ui/PageTransition";
import AIButton from "../ai/AIButton";
import AIAssistant from "../ai/AIAssistant";
import { ChatProvider } from "../../context/ChatContext";

const DashboardLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [aiOpen, setAiOpen] = useState(false);

    // Initial position for draggable AI launcher
    const [aiPosition, setAiPosition] = useState(() => {
        try {
            const saved = localStorage.getItem("prepflow_ai_launcher_pos");
            if (saved) {
                const parsed = JSON.parse(saved);
                if (typeof parsed.x === "number" && typeof parsed.y === "number") {
                    return parsed;
                }
            }
        } catch (e) {}
        return null; // Will compute bottom-right default on mount
    });

    useEffect(() => {
        const handleResize = () => {
            const defaultX = Math.max(16, window.innerWidth - 170);
            const defaultY = Math.max(16, window.innerHeight - 80);

            setAiPosition((current) => {
                if (!current) {
                    return { x: defaultX, y: defaultY };
                }
                // Keep clamped inside viewport on screen resize
                const clampedX = Math.max(16, Math.min(current.x, window.innerWidth - 150));
                const clampedY = Math.max(16, Math.min(current.y, window.innerHeight - 70));
                return { x: clampedX, y: clampedY };
            });
        };

        // Always clamp on mount so any saved desktop position fits within the mobile viewport
        handleResize();

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const handlePositionChange = (newPos) => {
        setAiPosition(newPos);
        try {
            localStorage.setItem("prepflow_ai_launcher_pos", JSON.stringify(newPos));
        } catch (e) {}
    };

    const closeSidebar = () => {
        setSidebarOpen(false);
    };

    const openAI = () => {
        setAiOpen(true);
    };

    const closeAI = useCallback(() => {
        setAiOpen(false);
    }, []);

    return (
        <div className="dashboard-layout">
            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={closeSidebar}
                />
            )}

            {/* Sidebar */}
            <Sidebar
                isOpen={sidebarOpen}
                onClose={closeSidebar}
            />

            {/* Main content */}
            <div className="dashboard-main">
                {/* Navbar */}
                <Navbar
                    onMenuClick={() => setSidebarOpen(true)}
                />

                {/* Page */}
                <main className="dashboard-content">
                    <PageTransition />
                </main>
            </div>

            {/* The chat keeps its state while the panel is closed. */}
            <ChatProvider>
                {aiOpen ? (
                    <AIAssistant
                        launcherPosition={aiPosition}
                        onClose={closeAI}
                    />
                ) : (
                    <AIButton
                        position={aiPosition}
                        onPositionChange={handlePositionChange}
                        onClick={openAI}
                    />
                )}
            </ChatProvider>
        </div>
    );
};

export default DashboardLayout;
