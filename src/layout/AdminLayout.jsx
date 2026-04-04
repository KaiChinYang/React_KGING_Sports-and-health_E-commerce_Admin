import React from 'react'
import { Outlet,Link, useNavigate } from 'react-router';
import useMessage from '../hooks/useMessage';
import api from "../api/axiosInstance";

export default function AdminLayout() {
  const { showSuccess, showError } = useMessage();
  const navigate = useNavigate();

  async function logOut() {
    try {
      await api.logOut();
      showSuccess("已成功登出");
      // 導回登入頁面，ProtectedRoute 會在下一次進入時再次驗證
      navigate("/login");
    } catch (error) {
      showError("登出失敗，請稍後再試");
      alert(error.response?.data?.message || "登出失敗");
    }
  }
  return (
    <>
      <header>
        <nav className="nav mt-2">
          <Link className="nav-link h4" to="/products">
            後臺產品列表
          </Link>
          <Link className="nav-link h4" to="/orders">
            後臺訂單列表
          </Link>
          <button className="btn btn-primary" onClick={logOut}>
            登出
          </button>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="mt-5 text-center">
        <p>2026 KGING-Admin</p>
      </footer>
    </>
  );
}
