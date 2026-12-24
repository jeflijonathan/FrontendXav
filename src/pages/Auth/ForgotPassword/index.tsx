import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useSnackbar } from "notistack";
import { StitchAuthShell } from "@components/Stitch/PortalChrome";
import AuthService from "@api/auth/service";
import authIllustration from "../../../assets/stitch/stitch_asset_7.png";

type PortalKey = "pegawai" | "siswa" | "orang-tua" | "pkl";

const PORTAL_LABELS: Record<PortalKey, string> = {
  pegawai: "Pegawai / Guru (NIY)",
  siswa: "Siswa (NIS)",
  "orang-tua": "Orang Tua / Wali Murid",
  pkl: "Pembimbing PKL / IDUKA",
};

const PORTAL_TO_BACKEND: Record<PortalKey, string> = {
  pegawai: "pegawai",
  siswa: "siswa",
  "orang-tua": "orang_tua",
  pkl: "pkl",
};

const PORTAL_TO_LOGIN_PATH: Record<PortalKey, string> = {
  pegawai: "/login/pegawai",
  siswa: "/login/siswa",
  "orang-tua": "/login/orang-tua",
  pkl: "/login/pkl",
};

export const ForgotPassword: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { enqueueSnackbar } = useSnackbar();

  const initialPortalParam = (searchParams.get("portal") || "pegawai").toLowerCase();
  const validPortal: PortalKey =
    initialPortalParam === "siswa" ||
    initialPortalParam === "orang-tua" ||
    initialPortalParam === "pkl"
      ? initialPortalParam
      : "pegawai";

  const urlToken = searchParams.get("token") || "";

  const [portal, setPortal] = useState<PortalKey>(validPortal);
  const [identifierOrEmail, setIdentifierOrEmail] = useState("");
  const [step, setStep] = useState<"request" | "reset" | "done">(
    urlToken ? "reset" : "request"
  );
  const [maskedEmail, setMaskedEmail] = useState("");
  const [targetEmail, setTargetEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [token, setToken] = useState(urlToken);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (urlToken) {
      setToken(urlToken);
      setStep("reset");
    }
  }, [urlToken]);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifierOrEmail.trim()) {
      setErrorMsg("Masukkan email terdaftar atau NIY / NIS / Username Anda.");
      return;
    }
    setIsLoading(true);
    setErrorMsg(null);
    const authService = new AuthService();
    try {
      const res = await authService.forgotPassword({
        portal: PORTAL_TO_BACKEND[portal],
        identifier_or_email: identifierOrEmail.trim(),
      });
      setMaskedEmail(res.masked_email);
      setTargetEmail(res.email);
      setStep("reset");
      enqueueSnackbar(`Kode OTP dikirim ke ${res.masked_email}`, { variant: "success" });
    } catch (err: any) {
      const msg =
        err?.response?.data?.detail ||
        err?.message ||
        "Gagal mengirim kode OTP reset kata sandi.";
      setErrorMsg(msg);
      enqueueSnackbar(msg, { variant: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token && !otpCode.trim()) {
      setErrorMsg("Masukkan kode OTP 6 digit yang dikirim ke email Anda.");
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setErrorMsg("Kata sandi baru minimal 6 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    const authService = new AuthService();
    try {
      await authService.resetPassword({
        email: targetEmail || undefined,
        otp_code: token ? undefined : otpCode.trim(),
        token: token || undefined,
        new_password: newPassword,
      });
      setStep("done");
      enqueueSnackbar("Kata sandi berhasil diperbarui!", { variant: "success" });
    } catch (err: any) {
      const msg =
        err?.response?.data?.detail ||
        err?.message ||
        "Gagal memperbarui kata sandi. Periksa kembali kode OTP Anda.";
      setErrorMsg(msg);
      enqueueSnackbar(msg, { variant: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <StitchAuthShell
      activePortal={portal}
      badgeText="Smart School - Pemulihan Akun"
      title="Lupa Kata Sandi"
      description="Reset kata sandi akun sekolah Anda secara aman melalui kode OTP yang dikirim ke email terdaftar."
      highlights={[
        { icon: "mark_email_read", text: "Kode OTP & link reset dikirim langsung ke email Anda" },
        { icon: "lock_reset", text: "Berlaku untuk akun Pegawai, Siswa, Orang Tua, dan Pembimbing PKL" },
      ]}
      illustrationSrc={authIllustration}
      illustrationAlt="Ilustrasi Reset Kata Sandi SMK Xaverius Palembang"
      rightBadgeIcon="lock_reset"
      rightBadgeText="Pemulihan Kata Sandi"
      rightTitle={
        step === "request"
          ? "Minta Kode Reset"
          : step === "reset"
          ? "Atur Ulang Kata Sandi"
          : "Kata Sandi Diperbarui"
      }
      rightSubtitle={
        step === "request"
          ? "Pilih portal dan masukkan email atau NIY / NIS / Username Anda."
          : step === "reset"
          ? maskedEmail
            ? `Masukkan kode OTP yang dikirim ke ${maskedEmail} dan kata sandi baru Anda.`
            : "Masukkan kata sandi baru Anda di bawah ini."
          : "Kata sandi Anda telah berhasil diubah. Silakan masuk kembali menggunakan kata sandi baru."
      }
      quickSwitchText="Kembali ke halaman login:"
      quickSwitchLinks={[
        { to: "/login/pegawai", icon: "work", label: "Login Pegawai" },
        { to: "/login/siswa", icon: "school", label: "Login Siswa" },
        { to: "/login/orang-tua", icon: "family_restroom", label: "Login Orang Tua" },
        { to: "/login/pkl", icon: "business_center", label: "Login PKL" },
      ]}
    >
      {step === "request" && (
        <form onSubmit={handleRequestOtp} noValidate className="space-y-5">
          <div className="space-y-1.5">
            <label className="block text-[14px] font-semibold text-[#0b1c30] dark:text-[#eaf1ff]" htmlFor="portal">
              Portal Akun
            </label>
            <select
              id="portal"
              value={portal}
              onChange={(e) => setPortal(e.target.value as PortalKey)}
              className="w-full px-4 py-3 bg-white dark:bg-[#132540] border border-[#c4c6cf] dark:border-[#2e486c] rounded-lg text-[15px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#001631] dark:focus:border-[#fdba45]"
            >
              {(Object.keys(PORTAL_LABELS) as PortalKey[]).map((key) => (
                <option key={key} value={key}>
                  {PORTAL_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[14px] font-semibold text-[#0b1c30] dark:text-[#eaf1ff]" htmlFor="identifier">
              Email atau NIY / NIS / Username
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#43474e] dark:text-[#94a3b8] text-[20px]">
                mail
              </span>
              <input
                id="identifier"
                type="text"
                value={identifierOrEmail}
                onChange={(e) => setIdentifierOrEmail(e.target.value)}
                placeholder="Contoh: nama@email.com atau NIY/NIS"
                className="w-full pl-11 pr-4 py-3 bg-white dark:bg-[#132540] border border-[#c4c6cf] dark:border-[#2e486c] rounded-lg text-[16px] text-[#0b1c30] dark:text-white placeholder:text-[#74777f] dark:placeholder:text-[#94a3b8] focus:outline-none focus:border-[#001631] dark:focus:border-[#fdba45] focus:ring-2 focus:ring-[#001631]/15 transition-all"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-lg px-4 py-3 text-[14px] bg-[#ffdad6] text-[#93000a] font-medium">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#001631] hover:bg-[#0d2b4e] dark:bg-[#fdba45] dark:hover:bg-[#ffdeae] dark:text-[#001631] disabled:opacity-60 text-white text-[14px] font-semibold py-3.5 px-6 rounded-lg shadow-sm transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">send</span>
            <span>{isLoading ? "Mengirim Email..." : "Kirim Kode OTP ke Email"}</span>
          </button>

          <div className="text-center">
            <Link
              to={PORTAL_TO_LOGIN_PATH[portal]}
              className="text-[13px] font-semibold text-[#0d2b4e] dark:text-[#fdba45] hover:underline"
            >
              Kembali ke Login
            </Link>
          </div>
        </form>
      )}

      {step === "reset" && (
        <form onSubmit={handleResetPassword} noValidate className="space-y-5">
          {!token && (
            <div className="space-y-1.5">
              <label className="block text-[14px] font-semibold text-[#0b1c30] dark:text-[#eaf1ff]" htmlFor="otp">
                Kode OTP (6 Digit)
              </label>
              <input
                id="otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="Masukkan 6 digit kode OTP"
                className="w-full px-4 py-3 bg-white dark:bg-[#132540] border border-[#c4c6cf] dark:border-[#2e486c] rounded-lg text-[18px] tracking-widest font-bold text-center text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#001631] dark:focus:border-[#fdba45]"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-[14px] font-semibold text-[#0b1c30] dark:text-[#eaf1ff]" htmlFor="new-password">
              Kata Sandi Baru
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#43474e] dark:text-[#94a3b8] text-[20px]">
                lock
              </span>
              <input
                id="new-password"
                type={showPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full pl-11 pr-12 py-3 bg-white dark:bg-[#132540] border border-[#c4c6cf] dark:border-[#2e486c] rounded-lg text-[16px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#001631] dark:focus:border-[#fdba45]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#43474e] dark:text-[#94a3b8] p-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {showPassword ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[14px] font-semibold text-[#0b1c30] dark:text-[#eaf1ff]" htmlFor="confirm-password">
              Konfirmasi Kata Sandi Baru
            </label>
            <input
              id="confirm-password"
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi kata sandi baru"
              className="w-full px-4 py-3 bg-white dark:bg-[#132540] border border-[#c4c6cf] dark:border-[#2e486c] rounded-lg text-[16px] text-[#0b1c30] dark:text-white focus:outline-none focus:border-[#001631] dark:focus:border-[#fdba45]"
            />
          </div>

          {errorMsg && (
            <div className="rounded-lg px-4 py-3 text-[14px] bg-[#ffdad6] text-[#93000a] font-medium">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#001631] hover:bg-[#0d2b4e] dark:bg-[#fdba45] dark:hover:bg-[#ffdeae] dark:text-[#001631] disabled:opacity-60 text-white text-[14px] font-semibold py-3.5 px-6 rounded-lg shadow-sm transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">check_circle</span>
            <span>{isLoading ? "Menyimpan..." : "Simpan Kata Sandi Baru"}</span>
          </button>

          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                setToken("");
                setStep("request");
                setErrorMsg(null);
              }}
              className="text-[13px] font-semibold text-[#0d2b4e] dark:text-[#fdba45] hover:underline cursor-pointer"
            >
              Minta ulang kode OTP
            </button>
          </div>
        </form>
      )}

      {step === "done" && (
        <div className="space-y-5 text-center">
          <div className="rounded-lg px-4 py-4 text-[14px] bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-medium">
            Kata sandi Anda berhasil diperbarui. Silakan masuk kembali dengan kata sandi baru.
          </div>
          <Link
            to={PORTAL_TO_LOGIN_PATH[portal]}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#001631] hover:bg-[#0d2b4e] dark:bg-[#fdba45] dark:hover:bg-[#ffdeae] dark:text-[#001631] text-white text-[14px] font-semibold py-3.5 px-6 rounded-lg shadow-sm transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">login</span>
            <span>Kembali ke Halaman Login</span>
          </Link>
        </div>
      )}
    </StitchAuthShell>
  );
};

export default ForgotPassword;
