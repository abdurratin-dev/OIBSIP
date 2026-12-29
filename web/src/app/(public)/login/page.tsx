"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Logo from "@/assets/logo.png";
import {
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  ArrowRight,
  Pizza,
  ChefHat,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import Image from "next/image";

export default function LoginPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e : React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e : React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const { error: loginError } = await authClient.signIn.email({
        email: formData.email,
        password: formData.password,
        callbackURL: "/",
      });

      if (loginError) {
        setError(loginError.message || "Invalid email or password.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const date = new Date().getFullYear();

  return (
    <main className="min-h-screen bg-[#fffdf8] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[650px] max-w-6xl overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-xl shadow-orange-100/40 lg:grid-cols-2">
        {/* Left Side - Branding */}
        <section className="relative hidden overflow-hidden bg-[#124b35] p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-orange-400/20 blur-3xl" />
          <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-green-300/10 blur-3xl" />

          <Link href="/" className="relative z-10 flex items-center gap-3">
            <Image src={Logo} alt="navLogo" height={40} width={40} />

            <span className="text-2xl font-extrabold">
              Pizza<span className="text-orange-400">Dash</span>
            </span>
          </Link>

          <div className="relative z-10 py-10 text-center">
            <div className="mx-auto mb-8 flex h-64 w-64 items-center justify-center rounded-full border border-white/10 bg-white/5">
              <div className="text-[130px] drop-shadow-2xl"><Image src={Logo} alt="navLogo" height={40} width={150} /></div>
            </div>

            <div className="mx-auto max-w-md">
              <h2 className="text-4xl font-extrabold leading-tight">
                Good Food.
                <br />
                Great Mood.
              </h2>

              <p className="mt-5 text-base leading-7 text-green-100/80">
                Freshly prepared pizzas, delicious ingredients, and
                unforgettable moments. Your favorite pizza is just a few clicks
                away.
              </p>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between text-sm text-green-100/60">
            <span>© {date} PizzaHouse</span>
            <span className="flex items-center gap-2">
              <ChefHat size={17} />
              Made with love
            </span>
          </div>
        </section>

        {/* Right Side - Login Form */}
        <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-14">
          <div className="w-full max-w-md">
            {/* Mobile Logo */}
            <Link href="/" className="mb-10 flex items-center gap-3 lg:hidden">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500 text-white">
                <Pizza size={25} />
              </div>

              <span className="text-xl font-extrabold text-gray-900">
                Pizza<span className="text-orange-500">House</span>
              </span>
            </Link>

            <div className="mb-8">
              <span className="mb-4 inline-flex rounded-full bg-orange-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-orange-600">
                Welcome Back
              </span>

              <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                Sign in to your
                <span className="text-orange-500"> account</span>
              </h1>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                Enter your email and password to access your account.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-bold text-gray-700"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    className="h-13 w-full rounded-xl border border-gray-200 bg-gray-50 pl-12 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-sm font-bold text-gray-700"
                  >
                    Password
                  </label>

                  <Link
                    href="/forgot-password"
                    className="text-xs font-bold text-orange-500 transition hover:text-orange-600"
                  >
                    Forgot Password?
                  </Link>
                </div>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    className="h-13 w-full rounded-xl border border-gray-200 bg-gray-50 pl-12 pr-12 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-orange-500"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                >
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading}
                className="flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight size={19} />
                  </>
                )}
              </button>
            </form>

            {/* Register Link */}
            <p className="mt-8 text-center text-sm text-gray-500">
              Don't have an account?{" "}
              <Link
                href="/register"
                className="font-extrabold text-orange-500 transition hover:text-orange-600"
              >
                Create Account
              </Link>
            </p>

            <div className="mt-10 border-t border-gray-100 pt-6 text-center">
              <Link
                href="/"
                className="text-sm font-semibold text-gray-500 transition hover:text-orange-500"
              >
                ← Back to Home
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
