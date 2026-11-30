import ReactDOM from "react-dom/client";
import App from "./App";
import { RuntimeConfigProvider } from "./config";
import { warmInitialRoute } from "./lib/initialLoadWarmup";
import "./index.css";

warmInitialRoute(window.location.pathname);

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <RuntimeConfigProvider>
    <App />
  </RuntimeConfigProvider>,
);
