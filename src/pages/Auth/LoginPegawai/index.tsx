import React from "react";
import { Link } from "react-router-dom";
import { StitchAuthShell } from "@components/Stitch/PortalChrome";
import useLoginPegawai from "./hook/useLoginPegawai";
import RoleSelectionDialog from "@components/Auth/RoleSelectionDialog";
import pegawaiIllustration from "../../../assets/stitch/stitch_asset_7.png";

export const LoginPegawai: React.FC = () => {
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
  } = useLoginPegawai();

  return (
    <StitchAuthShell
      activePortal="pegawai"
      badgeText="Smart School - Unggul dan Bermutu"
      title="Portal Pegawai & Guru"
      description="Kelola presensi siswa, rekapitulasi kehadiran kelas, dan administrasi akademik SMK Xaverius Palembang."
      highlights={[
        { icon: "verified_user", text: "Akses terenkripsi khusus staf & pengajar" },
        { icon: "analytics", text: "Sinkronisasi data presensi real-time" },
      ]}
      illustrationSrc={pegawaiIllustration}
      illustrationAlt="Ilustrasi Portal Pegawai & Guru SMK Xaverius Palembang"
      rightBadgeIcon="badge"
      rightBadgeText="Akses Internal Sekolah"
      rightTitle="Masuk sebagai Pegawai"
      rightSubtitle="Silakan masukkan NIY dan kata sandi akun pegawai Anda untuk melanjutkan."
      quickSwitchText="Bukan akun pegawai? Beralih ke portal lain:"
      quickSwitchLinks={[
        { to: "/login/siswa", icon: "school", label: "Login Siswa" },
        { to: "/login/orang-tua", icon: "family_restroom", label: "Login Orang Tua" },
        { to: "/login/pkl", icon: "business_center", label: "Login PKL" },
      ]}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <div className="space-y-1.5">
          <label className="block text-[14px] font-semibold text-[#0b1c30] dark:text-[#eaf1ff]" htmlFor="niy">
            NIY (Nomor Induk Yayasan)
          </label>
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#43474e] dark:text-[#94a3b8] text-[20px]">
              badge
            </span>
            <input
              {...register("niy")}
              id="niy"
              type="text"
              placeholder="Contoh: 198504122010011002"
              className="w-full pl-11 pr-4 py-3 bg-white dark:bg-[#132540] border border-[#c4c6cf] dark:border-[#2e486c] rounded-lg text-[16px] text-[#0b1c30] dark:text-white placeholder:text-[#74777f] dark:placeholder:text-[#94a3b8] focus:outline-none focus:border-[#001631] dark:focus:border-[#fdba45] focus:ring-2 focus:ring-[#001631]/15 transition-all"
            />
          </div>
          {errors.niy?.message && (
            <p className="text-[12px] text-[#ba1a1a] font-medium">{errors.niy.message}</p>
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
              placeholder="Masukkan kata sandi Anda"
              className="w-full pl-11 pr-12 py-3 bg-white dark:bg-[#132540] border border-[#c4c6cf] dark:border-[#2e486c] rounded-lg text-[16px] text-[#0b1c30] dark:text-white placeholder:text-[#74777f] dark:placeholder:text-[#94a3b8] focus:outline-none focus:border-[#001631] dark:focus:border-[#fdba45] focus:ring-2 focus:ring-[#001631]/15 transition-all"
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
            to="/forgot-password?portal=pegawai"
            className="text-[13px] font-semibold text-[#0d2b4e] dark:text-[#fdba45] hover:underline"
          >
            Lupa kata sandi?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full inline-flex items-center justify-center gap-2 bg-[#001631] hover:bg-[#0d2b4e] dark:bg-[#fdba45] dark:hover:bg-[#ffdeae] dark:text-[#001631] disabled:opacity-60 text-white text-[14px] font-semibold py-3.5 px-6 rounded-lg shadow-sm transition-all duration-200 active:scale-[0.99] cursor-pointer"
        >
          <span>{isLoading ? "Memproses Masuk..." : "Masuk ke Portal"}</span>
          <span className="material-symbols-outlined text-[18px]">login</span>
        </button>
      </form>

      <RoleSelectionDialog />
    </StitchAuthShell>
  );
};

export default LoginPegawai;
