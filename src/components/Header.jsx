import { publicAssetUrl } from "../utils/publicAssets";

function Header({ currentPage, onNavigate, user, onLogout, loggingOut }) {
  return (
    <header className="header">
      <div className="header-inner">
        <button
          className="brand-mark"
          type="button"
          aria-label="Về trang chủ"
          onClick={() => onNavigate("home")}
        >
          L
        </button>
        <div className="header-copy">
          <p className="eyebrow">KHÔNG GIAN KẾT NỐI LỚP HỌC</p>
          <h1>
            Letters Social <span>Mini</span>
          </h1>
          <p className="header-subtitle">Bảng tin lớp Ứng dụng Web</p>
        </div>
        <nav className="main-navigation" aria-label="Điều hướng chính">
          <button
            className={currentPage === "home" ? "is-active" : ""}
            type="button"
            aria-current={currentPage === "home" ? "page" : undefined}
            onClick={() => onNavigate("home")}
          >
            <span aria-hidden="true">⌂</span>
            Trang chủ
          </button>
          <button
            className={currentPage === "profile" ? "is-active" : ""}
            type="button"
            aria-current={currentPage === "profile" ? "page" : undefined}
            onClick={() => onNavigate("profile")}
          >
            <img src={publicAssetUrl("/profile-avatar.svg")} alt="" />
            Trang cá nhân
          </button>
        </nav>
        <div className="header-account">
          <span className="header-account-name">{user.name}</span>
          <button type="button" onClick={onLogout} disabled={loggingOut}>
            {loggingOut ? "Đang đăng xuất..." : "Đăng xuất"}
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
