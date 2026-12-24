import React from "react";
import { Link } from "react-router-dom";
import { StitchAuthShell } from "@components/Stitch/PortalChrome";
import useLoginOrangTua from "./hook/useLoginOrangTua";
import orangTuaIllustration from "../../../assets/stitch/stitch_asset_6.png";

export const LoginOrangTua: React.FC = () => {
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
  } = useLoginOrangTua();

  return (
    <StitchAuthShell
      activePortal="orang-tua"
      badgeText="SMK Xaverius Palembang"
      title="Portal Orang Tua / Wali Murid"
      description="Pantau kehadiran dan perkembangan belajar putra-putri Anda secara real-time, serta kirim surat izin dengan mudah."
      illustrationSrc={orangTuaIllustration}
      illustrationAlt="Ilustrasi Portal Orang Tua SMK Xaverius Palembang"
      rightBadgeIcon="family_restroom"
      rightBadgeText="Akses Wali Murid"
      rightTitle="Masuk sebagai Orang Tua"
      rightSubtitle="Silakan masukkan username dan kata sandi Anda yang terdaftar di sistem sekolah."
      quickSwitchText="Bukan Orang Tua / Wali Murid? Beralih ke portal lain:"
      quickSwitchLinks={[
        { to: "/login/siswa", icon: "school", label: "Login Siswa" },
        { to: "/login/pegawai", icon: "work", label: "Login Pegawai" },
        { to: "/login/pkl", icon: "business_center", label: "Login PKL" },
      ]}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <div className="space-y-1.5">
          <label className="block text-[14px] font-semibold text-[#0b1c30] dark:text-[#eaf1ff]" htmlFor="username">
            Username Orang Tua
          </label>
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#74777f] dark:text-[#94a3b8] text-[20px] pointer-events-none">
              badge
            </span>
            <input
              {...register("username")}
              id="username"
              type="text"
              placeholder="Masukkan username akun orang tua"
              className="w-full pl-11 pr-4 py-3 bg-white dark:bg-[#132540] border border-[#c4c6cf] dark:border-[#2e486c] rounded-lg text-[16px] text-[#0b1c30] dark:text-white placeholder:text-[#74777f] dark:placeholder:text-[#94a3b8] focus:outline-none focus:border-[#0d2b4e] dark:focus:border-[#fdba45] focus:ring-2 focus:ring-[#0d2b4e]/15 transition-all"
            />
          </div>
          {errors.username?.message && (
            <p className="text-[12px] text-[#ba1a1a] font-medium">{errors.username.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-[14px] font-semibold text-[#0b1c30] dark:text-[#eaf1ff]" htmlFor="password">
            Kata Sandi
          </label>
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#74777f] dark:text-[#94a3b8] text-[20px] pointer-events-none">
              lock
            </span>
            <input
              {...register("password")}
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Masukkan kata sandi Anda"
              className="w-full pl-11 pr-12 py-3 bg-white dark:bg-[#132540] border border-[#c4c6cf] dark:border-[#2e486c] rounded-lg text-[16px] text-[#0b1c30] dark:text-white placeholder:text-[#74777f] dark:placeholder:text-[#94a3b8] focus:outline-none focus:border-[#0d2b4e] dark:focus:border-[#fdba45] focus:ring-2 focus:ring-[#0d2b4e]/15 transition-all"
            />
            <button
              type="button"
              onClick={toggleShowPassword}
              aria-label="Tampilkan atau sembunyikan kata sandi"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#43474e] dark:text-[#94a3b8] hover:text-[#0d2b4e] dark:hover:text-white rounded-md transition-colors cursor-pointer"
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
            to="/forgot-password?portal=orang-tua"
            className="text-[13px] font-semibold text-[#0d2b4e] dark:text-[#fdba45] hover:underline"
          >
            Lupa kata sandi?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-[#0d2b4e] text-white dark:bg-[#fdba45] dark:text-[#001631] dark:hover:bg-[#ffdeae] text-[14px] font-semibold py-3.5 px-6 rounded-lg hover:bg-[#001631] disabled:opacity-60 active:scale-[0.99] transition-all duration-200 shadow-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{isLoading ? "Memproses Masuk..." : "Masuk ke Portal"}</span>
          <span className="material-symbols-outlined text-[20px]">login</span>
        </button>
      </form>
    </StitchAuthShell>
  );
};

export default LoginOrangTua;
