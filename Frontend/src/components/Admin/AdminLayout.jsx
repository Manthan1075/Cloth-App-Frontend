import { Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import AdminNavbar from "./AdminNavbar";

function AdminLayout() {
    return (
        <div className="min-h-screen bg-gray-50">
            <AdminSidebar />

            <div className="ml-64">
                <AdminNavbar />

                <main className="p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default AdminLayout;