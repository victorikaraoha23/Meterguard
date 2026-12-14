export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#161614]">
      <nav className="border-b border-[#DCD9D0] bg-[#ECEAE4] sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[#DF1377] font-semibold">MG</span>
            <span className="font-bold text-xl">MeterGuard</span>
          </div>
          <div className="text-sm text-[#5A5854]">Sign in to your account</div>
        </div>
      </nav>

      <div className="max-w-md mx-auto px-6 py-12">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-[#161614] mb-2">Sign in</h1>
          <p className="text-[#5A5854]">Welcome back to MeterGuard</p>
        </div>

        <div className="bg-[#ECEAE4] rounded-xl border border-[#DCD9D0] p-8">
          <form className="space-y-4">
            <div>
              <label className="block text-sm text-[#5A5854] mb-1">Email address</label>
              <input type="email" required className="w-full border border-[#DCD9D0] rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm text-[#5A5854] mb-1">Password</label>
              <input type="password" required minLength={8} className="w-full border border-[#DCD9D0] rounded-lg px-3 py-2" />
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-[#5A5854]">
                <input type="checkbox" className="rounded text-[#DF1377]" />
                Remember me
              </label>
              <a href="/auth/forgot-password" className="text-sm text-[#DF1377] hover:text-[#C20E66]">Forgot password?</a>
            </div>
            <button type="submit" className="w-full py-3 bg-[#DF1377] text-white rounded-lg font-semibold hover:bg-[#C20E66]">
              Sign in
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-[#5A5854]">
            Don&apos;t have an account?{" "}
            <a href="/auth/register" className="text-[#DF1377] hover:text-[#C20E66] font-medium">Create account</a>
          </p>
        </div>
      </div>
    </div>
  );
}
