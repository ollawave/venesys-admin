"use client";

import { useEffect, useState } from "react";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("/api/check").then(r => r.json()).then(d => {
      setAuthed(d.ok);
      setChecking(false);
    });
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(false);
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      setAuthed(true);
    } else {
      setError(true);
    }
  };

  if (checking) return <div className="min-h-screen flex items-center justify-center text-gray-400">확인 중...</div>;

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <form onSubmit={handleLogin} className="bg-white p-8 rounded-lg shadow-sm border w-80">
          <h1 className="text-lg font-bold mb-6 text-center">VENESYS Admin</h1>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="비밀번호"
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm mb-3 focus:outline-none focus:border-black"
            autoFocus
          />
          {error && <p className="text-red-500 text-xs mb-3">비밀번호가 올바르지 않습니다.</p>}
          <button type="submit" className="w-full py-2 bg-black text-white text-sm rounded hover:bg-gray-800 transition">
            로그인
          </button>
        </form>
      </div>
    );
  }

  return <>{children}</>;
}
