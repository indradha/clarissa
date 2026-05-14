"use client";

import { useEffect } from "react";

export default function ThemeApplier() {
  useEffect(() => {
    const stored = localStorage.getItem("clarissa_theme") ?? "light";
    document.documentElement.classList.toggle("dark", stored === "dark");
  }, []);
  return null;
}
