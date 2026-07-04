import { createRoot } from "react-dom/client";
import App from "./App";
import "./global.css"; // Import global CSS for consistent font styling

const container = document.getElementById("root");
const root = createRoot(container);

root.render(<App />);
