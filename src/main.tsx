import ReactDOM from "react-dom/client";
import "@grimdeck/kit/tokens.css";
import { ErrorBoundary } from "@grimdeck/kit/ErrorBoundary";
import App from "./App";
import "./styles/app.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <ErrorBoundary appName="Grimview">
    <App />
  </ErrorBoundary>,
);
