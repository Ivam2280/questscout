import LoginForm from "../../components/LoginForm/LoginForm";
import ProgressiveImage from "../../components/ProgressiveImage/ProgressiveImage";
import ScrollToTop from "../../components/ScrollToTopWrapper/ScrollToTopWrapper";
import "./LoginPage.css";

const loginImage = "/images/ui/login-hero.jpg";

function LoginPage() {
  return (
    <main className="auth-page">
      <div className="auth-layout">
        <div className="auth-showcase" aria-hidden="true">
          <ProgressiveImage
            src={loginImage}
            alt=""
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </div>
        <LoginForm />
      </div>
    </main>
  );
}

export default ScrollToTop(LoginPage);
