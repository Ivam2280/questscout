import LoginForm from "../../components/LoginForm/LoginForm";
import ScrollToTop from "../../components/ScrollToTopWrapper/ScrollToTopWrapper";
import "./LoginPage.css";

function LoginPage() {
  return (
    <main className="auth-page">
      <div className="auth-layout">
        <div className="auth-showcase" aria-hidden="true" />
        <LoginForm />
      </div>
    </main>
  );
}

export default ScrollToTop(LoginPage);
