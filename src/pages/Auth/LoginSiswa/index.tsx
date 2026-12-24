import React from "react";
import { Link } from "react-router-dom";
import { StitchAuthShell } from "@components/Stitch/PortalChrome";
import useLoginSiswa from "./hook/useLoginSiswa";
import RoleSelectionDialog from "@components/Auth/RoleSelectionDialog";
import siswaIllustration from "../../../assets/stitch/stitch_asset_4.png";

export const LoginSiswa: React.FC = () => {
  const {
    form: {
      register,
      formState: { errors },
    },
    isLoading,
    serverError,
    showPassword,
    toggleShowPassword,
    onSubmit,
  } = useLoginSiswa();

  return (
    <StitchAuthShell
      activePortal="siswa"
      badgeText="SMART SCHOOL"
      title="Portal Siswa"
      description="Akses rekap kehadiran harian, jadwal pelajaran, dan informasi akademik SMK Xaverius Palembang."
      highlights={[
        { icon: "schedule", text: "Pantau jadwal pelajaran dan agenda ujian secara real-time." },
        { icon: "verified_user", text: "Terintegrasi dengan sistem presensi dan nilai sekolah." },
      ]}
      illustrationSrc={siswaIllustration}
      illustrationAlt="Ilustrasi Portal Siswa SMK Xaverius Palembang"
      rightBadgeIcon="school"
      rightBadgeText="Akses Akademik Siswa"
      rightTitle="Masuk sebagai Siswa"
      rightSubtitle="Silakan masukkan NIS dan kata sandi Anda untuk melanjutkan."
      quickSwitchText="Bukan akun siswa? Beralih ke portal lain:"
      quickSwitchLinks={[
        { to: "/login/orang-tua", icon: "family_restroom", label: "Login Orang Tua" },
        { to: "/login/pegawai", icon: "work", label: "Login Pegawai" },
        { to: "/login/pkl", icon: "business_center", label: "Login PKL" },
      ]}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <div className="space-y-1.5">
          <label className="block text-[14px] font-semibold text-[#0b1c30] dark:text-[#eaf1ff]" htmlFor="nis">
            NIS (Siswa)
          </label>
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#43474e] dark:text-[#94a3b8] text-[20px]">
              badge
            </span>
            <input
              {...register("nis")}
              id="nis"
              type="text"
              inputMode="numeric"
              placeholder="Masukkan NIS (Siswa)"
              className="w-full pl-11 pr-4 py-2.5 bg-white dark:bg-[#132540] border border-[#c4c6cf] dark:border-[#2e486c] rounded-lg text-[16px] text-[#0b1c30] dark:text-white placeholder:text-[#74777f] dark:placeholder:text-[#94a3b8] focus:outline-none focus:border-[#001631] dark:focus:border-[#fdba45] focus:ring-2 focus:ring-[#001631]/15 transition-all"
            />
          </div>
          {errors.nis?.message && (
            <p className="text-[12px] text-[#ba1a1a] font-medium">{errors.nis.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-[14px] font-semibold text-[#0b1c30] dark:text-[#eaf1ff]" htmlFor="password">
            Kata Sandi
          </label>
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#43474e] dark:text-[#94a3b8] text-[20px]">
              lock
            </span>
            <input
              {...register("password")}
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Masukkan kata sandi"
              className="w-full pl-11 pr-11 py-2.5 bg-white dark:bg-[#132540] border border-[#c4c6cf] dark:border-[#2e486c] rounded-lg text-[16px] text-[#0b1c30] dark:text-white placeholder:text-[#74777f] dark:placeholder:text-[#94a3b8] focus:outline-none focus:border-[#001631] dark:focus:border-[#fdba45] focus:ring-2 focus:ring-[#001631]/15 transition-all"
            />
            <button
              type="button"
              onClick={toggleShowPassword}
              aria-label="Tampilkan atau sembunyikan kata sandi"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#43474e] dark:text-[#94a3b8] hover:text-[#001631] dark:hover:text-white p-1 rounded transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">
                {showPassword ? "visibility_off" : "visibility"}
              </span>
            </button>
          </div>
          {errors.password?.message && (
            <p className="text-[12px] text-[#ba1a1a] font-medium">{errors.password.message}</p>
          )}
        </div>

        {serverError && (
          <div className="rounded-lg px-4 py-3 text-[14px] bg-[#ffdad6] text-[#93000a] font-medium">
            {serverError}
          </div>
        )}

        <div className="flex justify-end">
          <Link
            to="/forgot-password?portal=siswa"
            className="text-[13px] font-semibold text-[#0d2b4e] dark:text-[#fdba45] hover:underline"
          >
            Lupa kata sandi?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full inline-flex items-center justify-center gap-2 bg-[#0d2b4e] hover:bg-[#001631] dark:bg-[#fdba45] dark:hover:bg-[#ffdeae] dark:text-[#001631] disabled:opacity-60 text-white text-[14px] font-semibold py-3 px-6 rounded-lg shadow-sm transition-all duration-200 active:scale-95 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">login</span>
          <span>{isLoading ? "Memproses Masuk..." : "Masuk ke Portal"}</span>
        </button>
      </form>

      <RoleSelectionDialog />
    </StitchAuthShell>
  );
};

export default LoginSiswa;
