import { useState } from "react";

function AuthPage({ onLogin, onRegister, serviceError, onRetry }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isRegistering = mode === "register";

  function changeMode(nextMode) {
    setMode(nextMode);
    setError("");
    setPassword("");
    setConfirmation("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (isRegistering && password !== confirmation) {
      setError("Mật khẩu xác nhận chưa khớp.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (isRegistering) {
        await onRegister({ name, email, password });
      } else {
        await onLogin({ email, password });
      }
    } catch (submitError) {
      setError(submitError.message || "Không thể hoàn tất yêu cầu.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-brand" aria-hidden="true">L</div>
        <p className="auth-eyebrow">LETTERS SOCIAL · LỚP ỨNG DỤNG WEB</p>
        <h1 id="auth-title">{isRegistering ? "Tạo tài khoản" : "Chào mừng trở lại"}</h1>
        <p className="auth-description">
          {isRegistering
            ? "Tạo tài khoản để cùng chia sẻ những khoảnh khắc với lớp."
            : "Đăng nhập để tiếp tục kết nối cùng lớp mình."}
        </p>

        <div className="auth-tabs" role="tablist" aria-label="Chọn hình thức tài khoản">
          <button
            id="login-tab"
            className={!isRegistering ? "is-active" : ""}
            type="button"
            role="tab"
            aria-selected={!isRegistering}
            aria-controls="auth-form"
            onClick={() => changeMode("login")}
          >
            Đăng nhập
          </button>
          <button
            id="register-tab"
            className={isRegistering ? "is-active" : ""}
            type="button"
            role="tab"
            aria-selected={isRegistering}
            aria-controls="auth-form"
            onClick={() => changeMode("register")}
          >
            Đăng ký
          </button>
        </div>

        {serviceError && (
          <div className="auth-error" role="alert">
            <p>{serviceError}</p>
            <button type="button" onClick={onRetry}>Thử kết nối lại</button>
          </div>
        )}
        {error && <p className="auth-error" role="alert">{error}</p>}

        <form id="auth-form" className="auth-form" onSubmit={handleSubmit}>
          {isRegistering && (
            <label>
              Tên hiển thị
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                maxLength={40}
                required
              />
            </label>
          )}
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              maxLength={254}
              required
            />
          </label>
          <label>
            Mật khẩu
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={isRegistering ? "new-password" : "current-password"}
              minLength={isRegistering ? 8 : undefined}
              maxLength={128}
              required
            />
          </label>
          {isRegistering && (
            <label>
              Nhập lại mật khẩu
              <input
                type="password"
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
              />
            </label>
          )}
          <button className="auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? "Đang xử lý..."
              : isRegistering
                ? "Tạo tài khoản"
                : "Đăng nhập"}
          </button>
        </form>

        <p className="auth-security-note">
          Mật khẩu được băm và không lưu trong trình duyệt.
        </p>
      </section>
    </main>
  );
}

export default AuthPage;
