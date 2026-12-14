"use client";

import { useState } from "react";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [orgName, setOrgName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name, organizationName: orgName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed");
        return;
      }
      window.location.href = "/dashboard";
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err) || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F8FA]">
      <div className="w-full max-w-md bg-white rounded-xl border border-[#E5E8EC] p-8">
        <div className="mb-8">
          <span className="text-[#3157D5] font-semibold">MG</span>
          <span className="ml-1 text-xl font-bold text-[#17191D]">MeterGuard</span>
        </div>
        <h1 className="text-2xl font-semibold text-[#17191D] mb-2">Create account</h1>
        <p className="text-[#69717D] mb-6">Start verifying your usage billing against Stripe.</p>
        {error && (
          <div id="register-error" className="mb-4 p-3 rounded-lg bg-[#FDF3F2] border border-[#F2CFC8] text-sm text-[#D04444]">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="register-name" className="block text-sm text-[#69717D] mb-1">Full name</label>
            <input
              id="register-name"
              type="text"
              required
              className="w-full border border-[#E5E8EC] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#3157D5]"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="register-email" className="block text-sm text-[#69717D] mb-1">Email address</label>
            <input
              id="register-email"
              type="email"
              required
              className="w-full border border-[#E5E8EC] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#3157D5]"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="register-password" className="block text-sm text-[#69717D] mb-1">Password</label>
            <input
              id="register-password"
              type="password"
              required
              minLength={8}
              className="w-full border border-[#E5E8EC] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#3157D5]"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="register-org" className="block text-sm text-[#69717D] mb-1">Organization name</label>
            <input
              id="register-org"
              type="text"
              required
              className="w-full border border-[#E5E8EC] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#3157D5]"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-[#3157D5] text-white rounded-lg text-sm font-medium disabled:opacity-50 hover:bg-[#2848a8]"
            aria-describedby={error ? "register-error" : undefined}
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-[#69717D]">
          Already have an account?{" "}
          <a href="/auth/login" className="text-[#3157D5] hover:underline font-medium">
            Sign in
          </a>
        </p>
      </div>
    </div>
  );
}