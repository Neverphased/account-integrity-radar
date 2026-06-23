import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#07111f",
        panel: "#0b1b2d",
        panel2: "#10263b",
        line: "#17344d",
        cyan: "#20d3dc",
        teal: "#10bfae",
        amber: "#f59e0b",
        flame: "#f97316",
        danger: "#ef4444"
      },
      boxShadow: {
        glow: "0 0 28px rgba(32, 211, 220, 0.16)"
      }
    }
  },
  plugins: []
};

export default config;
