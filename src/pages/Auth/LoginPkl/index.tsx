import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSnackbar } from "notistack";
import { StitchAuthShell } from "@components/Stitch/PortalChrome";
import AuthService from "@api/auth/service";
import useAuthStore from "@common/store/useAuthStore";
import pklIllustration from "../../../assets/stitch/stitch_asset_5.png";

export const LoginPkl: React.FC = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { enqueueSnackbar } = useSnackbar();
  const { setUser, setActiveRole, setIsRoleModalOpen } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorMsg("Mohon lengkapi Username / Email dan Kata Sandi PKL Anda.");
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    const authService = new AuthService();

    await authService.loginPkl(
      { username: username.trim(), password },
      {
        onSuccess: (res) => {
          setIsLoading(false);
          setUser(res.user);
          setActiveRole("pembimbing_iduka");
          setIsRoleModalOpen(false);
          enqueueSnackbar("Login Pembimbing PKL / IDUKA berhasil!", { variant: "success" });

          const from = (location.state as any)?.from?.pathname || "/dashboard";
          navigate(from, { replace: true });
        },
        onError: (err) => {
          setIsLoading(false);
          const msg =
            err?.message || "Gagal masuk. Periksa kembali username/email dan kata sandi.";
          setErrorMsg(msg);
          enqueueSnackbar(msg, { variant: "error" });
        },
      }
    );
  };

  return (
    <StitchAuthShell
      activePortal="pkl"
      badgeText="PORTAL PKL"
      title="Portal PKL"
      description="Akses logbook harian, absensi praktik kerja lapangan, dan monitoring pembimbing secara real-time."
      illustrationSrc={pklIllustration}
      illustrationAlt="Ilustrasi Portal PKL SMK Xaverius Palembang"
      rightBadgeIcon="business_center"
      rightBadgeText="Akses Portal PKL"
      rightTitle="Masuk ke Portal PKL"
      rightSubtitle="Silakan masukkan kredensial akun PKL Anda untuk melanjutkan."
      quickSwitchText="Beralih ke portal lain:"
      quickSwitchLinks={[
        { to: "/login/siswa", icon: "school", label: "Login Siswa" },
        { to: "/login/orang-tua", icon: "family_restroom", label: "Login Orang Tua" },
        { to: "/login/pegawai", icon: "work", label: "Login Pegawai" },
      ]}
      bottomNote="Belum memiliki akun PKL? Hubungi koordinator PKL SMK Xaverius Palembang untuk aktivasi akun."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="space-y-1.5">
          <label className="block text-[14px] font-semibold text-[#0b1c30] dark:text-[#eaf1ff]" htmlFor="pkl-username">
            Username / Email
          </label>
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#43474e] dark:text-[#94a3b8] text-[20px]">
              person
            </span>
            <input
              id="pkl-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Masukkan username atau email"
              className="w-full pl-11 pr-4 py-3 rounded-lg bg-white dark:bg-[#132540] border border-[#c4c6cf] dark:border-[#2e486c] text-[#0b1c30] dark:text-white placeholder:text-[#74777f] dark:placeholder:text-[#94a3b8] text-[16px] focus:outline-none focus:border-[#0d2b4e] dark:focus:border-[#fdba45] focus:ring-2 focus:ring-[#0d2b4e]/15 transition-all"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[14px] font-semibold text-[#0b1c30] dark:text-[#eaf1ff]" htmlFor="pkl-password">
            Kata Sandi
          </label>
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#43474e] dark:text-[#94a3b8] text-[20px]">
              lock
            </span>
            <input
              id="pkl-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              className="w-full pl-11 pr-11 py-3 rounded-lg bg-white dark:bg-[#132540] border border-[#c4c6cf] dark:border-[#2e486c] text-[#0b1c30] dark:text-white placeholder:text-[#74777f] dark:placeholder:text-[#94a3b8] text-[16px] focus:outline-none focus:border-[#0d2b4e] dark:focus:border-[#fdba45] focus:ring-2 focus:ring-[#0d2b4e]/15 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label="Tampilkan kata sandi"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#43474e] dark:text-[#94a3b8] hover:text-[#0d2b4e] dark:hover:text-white transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">
                {showPassword ? "visibility_off" : "visibility"}
              </span>
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-lg px-4 py-3 text-[14px] bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300">
            {errorMsg}
          </div>
        )}

        <div className="flex justify-end">
          <Link
            to="/forgot-password?portal=pkl"
            className="text-[13px] font-semibold text-[#0d2b4e] dark:text-[#fdba45] hover:underline"
          >
            Lupa kata sandi?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full inline-flex items-center justify-center gap-2 bg-[#0d2b4e] dark:bg-[#fdba45] dark:text-[#001631] dark:hover:bg-[#ffdeae] text-white text-[14px] font-semibold py-3.5 px-6 rounded-lg hover:bg-[#001631] active:scale-[0.99] transition-all duration-200 shadow-sm cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <span>{isLoading ? "Memproses..." : "Masuk"}</span>
          <span className="material-symbols-outlined text-[18px]">
            {isLoading ? "hourglass_top" : "login"}
          </span>
        </button>
      </form>
    </StitchAuthShell>
  );
};

export default LoginPkl;
