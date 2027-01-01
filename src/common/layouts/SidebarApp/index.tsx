import clsx from "clsx";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import SettingsIcon from "@mui/icons-material/Settings";
import HelpIcon from "@mui/icons-material/Help";
import LogoutIcon from "@mui/icons-material/Logout";
import SchoolIcon from "@mui/icons-material/School";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import BusinessIcon from "@mui/icons-material/Business";
import PersonIcon from "@mui/icons-material/Person";
import Avatar from "@mui/material/Avatar";
import { useNavigate } from "react-router-dom";
import useSidebarStore from "../../store/useSidebarStore";
import useAuthStore from "../../store/useAuthStore";
import ItemMenu from "./ItemMenu";
import type { MenuItemType } from "../../types";
import LogoSidebar from "./LogoSidebar";
import BaseMenu from "./BaseMenu";
import getProfilePhotoUrl from "@utils/getProfilePhotoUrl";
import CoPresentIcon from "@mui/icons-material/CoPresent";
import DescriptionIcon from "@mui/icons-material/Description";
import SportsSoccerIcon from "@mui/icons-material/SportsSoccer";
import WorkIcon from "@mui/icons-material/Work";
const SidebarApp = () => {
  const { isSidebarOpen, handleSidebarToggle } = useSidebarStore();
  const { user, activeRole, logout } = useAuthStore();
  const navigate = useNavigate();

  const normalizedRole = (activeRole || "").toLowerCase().trim();
  const hasSidebarRole = (allowed: string[]) =>
    allowed.includes(normalizedRole) ||
    (!normalizedRole &&
      (user?.roles?.some((r) => allowed.includes((r.name || "").toLowerCase().trim())) ??
        false));

  const isParent = hasSidebarRole(["orang_tua", "parent"]);
  const isPembimbingIduka = hasSidebarRole(["pembimbing_iduka"]);
  const isPembimbingKonseling = hasSidebarRole(["pembimbing_konseling"]);
  const isKaprodi = hasSidebarRole(["kaprodi"]);
  const isWaliKelas = hasSidebarRole(["wali_kelas", "walikelas"]);
  const canManageSchedule = hasSidebarRole(["kepala_sekolah", "kurikulum", "admin", "superadmin"]);
  const canAccessAcademicScore = hasSidebarRole(["guru"]);
  const canAccessRapor = hasSidebarRole([
    "guru",
    "teacher",
    "wali_kelas",
    "walikelas",
    "kurikulum",
    "waka_kurikulum",
    "kepala_sekolah",
    "admin",
    "superadmin",
  ]);
  const canAccessAttendance = hasSidebarRole(["guru", "siswa", "student"]);
  const hideBukuIndukMenu = hasSidebarRole([
    "guru",
    "teacher",
    "tu",
    "siswa",
    "student",
  ]);
  const canAccessAkademik = hasSidebarRole([
    "tu",
    "kepala_sekolah",
    "kurikulum",
    "waka_kurikulum",
  ]);
  const canAccessSchoolInfo = hasSidebarRole(["kurikulum", "kepala_sekolah", "tu", "admin", "superadmin"]);
  const canAccessAnnouncements = hasSidebarRole([
    "kurikulum",
    "kepala_sekolah",
    "tu",
    "kesiswaan",
    "admin",
    "superadmin",
  ]);
  const hideUsersMenu = hasSidebarRole([
    "kepala_sekolah",
    "guru",
    "teacher",
    "guru_piket",
    "guru_pembimbing",
    "pembimbing_iduka",
    "pembimbing_pkl",
    "kesiswaan",
    "siswa",
    "student",
    "wali_kelas",
    "walikelas",
    "pengurus_kelas",
    "kaprodi",
  ]);
  const hideSuratMenu = hasSidebarRole(["guru", "teacher", "tu"]);

  const isSiswaEkstra = hasSidebarRole(["siswa", "student"]);
  const isGuruEkstra = hasSidebarRole(["guru", "teacher"]);
  const isKurikulumEkstra = hasSidebarRole(["kurikulum", "waka_kurikulum", "admin", "superadmin"]);
  const canAccessPklMenu = hasSidebarRole([
    "kurikulum",
    "waka_kurikulum",
    "guru_pembimbing",
    "kaprodi",
    "kepala_sekolah",
    "admin",
    "superadmin",
  ]);
  const canAccessPklSchedule =
    canAccessPklMenu ||
    hasSidebarRole(["pembimbing_iduka", "pembimbing_pkl", "siswa", "student"]);

  const ekstraSubItems = [
    ...(isSiswaEkstra
      ? [
          { label: "Registrasi Ekstrakurikuler", href: "/ekstrakurikuler/registrasi" },
          { label: "Ekstrakurikuler Saya", href: "/ekstrakurikuler/saya" },
          { label: "Jadwal Ekstrakurikuler", href: "/ekstrakurikuler/jadwal" },
          { label: "Scan Kehadiran Ekstra", href: "/ekstrakurikuler/scan" },
        ]
      : []),
    ...(isGuruEkstra || isKurikulumEkstra
      ? [
          { label: "Kelola Peserta", href: "/ekstrakurikuler/peserta" },
          { label: "Kehadiran Ekstrakurikuler", href: "/ekstrakurikuler/kehadiran" },
        ]
      : []),
    ...(isGuruEkstra
      ? [{ label: "Input Nilai Ekstrakurikuler", href: "/ekstrakurikuler/nilai" }]
      : isKurikulumEkstra
      ? [{ label: "Rekap Nilai Ekstrakurikuler", href: "/ekstrakurikuler/nilai" }]
      : []),
    ...(isKurikulumEkstra
      ? [{ label: "Data Ekstrakurikuler", href: "/ekstrakurikuler/data" }]
      : []),
  ];

  const handleLogout = async () => {
    await logout(navigate);
  };

  const kbmSubItems = [
    ...(canAccessAttendance
      ? [{ label: "Presensi Siswa", href: "/presensi-siswa" }]
      : []),
    ...(!hideBukuIndukMenu
      ? [{ label: "Buku Induk Kehadiran", href: "/buku-induk-kehadiran" }]
      : []),
    ...(canAccessAcademicScore
      ? [{ label: "Nilai Akademik", href: "/nilai-akademik" }]
      : []),
    ...(canAccessRapor
      ? [{ label: "Rapor Siswa", href: "/rapor-siswa" }]
      : []),
    ...(isWaliKelas
      ? [{ label: "Rapor PKL", href: "/pkl/rapor" }]
      : []),
    ...(isGuruEkstra
      ? [{ label: "Pengurus Kelas", href: "/pengurus-kelas" }]
      : []),
    ...(isSiswaEkstra
      ? [{ label: "Nilai Akademik & PKL", href: "/nilai-siswa" }]
      : []),
  ];

  const menuItems: MenuItemType[] = isParent
    ? [
        {
          icon: <DashboardIcon fontSize="small" />,
          label: "Dashboard",
          href: "/dashboard",
        },
        {
          icon: <CoPresentIcon fontSize="small" />,
          label: "KBM",
          subItems: [{ label: "Buku Induk Kehadiran", href: "/buku-induk-kehadiran" }],
        },
        {
          icon: <DescriptionIcon fontSize="small" />,
          label: "Surat",
          subItems: [{ label: "Surat Izin Siswa", href: "/surat-izin" }],
        },
        {
          icon: <SettingsIcon fontSize="small" />,
          label: "Pengaturan",
          subItems: [{ label: "Profile", href: "/dashboard-profile" }],
        },
      ]
    : isPembimbingIduka
    ? [
        {
          icon: <DashboardIcon fontSize="small" />,
          label: "Dashboard",
          href: "/dashboard",
        },
        {
          icon: <WorkIcon fontSize="small" />,
          label: "PKL",
          subItems: [
            { label: "Pelaksanaan Jam PKL", href: "/pkl/jadwal-jam" },
            { label: "Presensi Peserta PKL", href: "/pkl/presensi" },
            { label: "Logbook Harian", href: "/pkl/logbook" },
            { label: "Nilai PKL", href: "/pkl/nilai" },
            { label: "Rapor PKL", href: "/pkl/rapor" },
          ],
        },
        {
          icon: <SettingsIcon fontSize="small" />,
          label: "Pengaturan",
          subItems: [{ label: "Profile", href: "/dashboard-profile" }],
        },
      ]
    : isPembimbingKonseling
    ? [
        {
          icon: <DashboardIcon fontSize="small" />,
          label: "Dashboard",
          href: "/dashboard",
        },
        {
          icon: <SettingsIcon fontSize="small" />,
          label: "Pengaturan",
          subItems: [{ label: "Profile", href: "/dashboard-profile" }],
        },
      ]
    : isKaprodi
    ? [
        {
          icon: <DashboardIcon fontSize="small" />,
          label: "Dashboard",
          href: "/dashboard",
        },
        {
          icon: <WorkIcon fontSize="small" />,
          label: "PKL",
          subItems: [
            { label: "Registrasi", href: "/pkl/registrasi" },
            { label: "TP PKL (Jurusan)", href: "/pkl/tp" },
            { label: "Pelaksanaan Jam PKL", href: "/pkl/jadwal-jam" },
            { label: "Presensi Peserta PKL", href: "/pkl/presensi" },
            { label: "Logbook Harian", href: "/pkl/logbook" },
            { label: "Nilai PKL", href: "/pkl/nilai" },
            { label: "Rapor PKL", href: "/pkl/rapor" },
          ],
        },
        {
          icon: <SettingsIcon fontSize="small" />,
          label: "Pengaturan",
          subItems: [{ label: "Profile", href: "/dashboard-profile" }],
        },
      ]
    : [
    {
      icon: <DashboardIcon fontSize="small" />,
      label: "Dashboard",
      href: "/dashboard",
    },
    ...(canAccessAkademik
      ? [
          {
            icon: <SchoolIcon fontSize="small" />,
            label: "Akademik",
            subItems: [
              { label: "Jurusan", href: "/majors" },
              { label: "Kelas", href: "/classes" },
              { label: "Kategori Mapel", href: "/category-subjects" },
              { label: "Mapel", href: "/subjects" },
              { label: "Kategori Ekstra", href: "/category-extras" },
            ],
          },
        ]
      : []),
    ...(kbmSubItems.length > 0
      ? [
          {
            icon: <CoPresentIcon fontSize="small" />,
            label: "KBM",
            subItems: kbmSubItems,
          },
        ]
      : []),
    ...(!hideSuratMenu
      ? [
          {
            icon: <DescriptionIcon fontSize="small" />,
            label: "Surat",
            subItems: [
              { label: "Surat Izin Siswa", href: "/surat-izin" },
            ],
          },
        ]
      : []),
    {
      icon: <CalendarMonthIcon fontSize="small" />,
      label: "Jadwal",
      subItems: [
        { label: "Kalender Akademik", href: "/kalender-akademik" },
        ...(canManageSchedule
          ? [
              { label: "Alokasi Jam & JP", href: "/alokasi-jp" },
              { label: "Pengajar", href: "/teaching-staff" },
              { label: "Roster Jam Belajar", href: "/roster-jam" },
            ]
          : []),
        { label: "Jadwal Pelajaran", href: "/jadwal-pelajaran" },
        { label: "Jadwal Piket", href: "/jadwal-piket" },
        ...(!hasSidebarRole(["siswa", "student", "pengurus_kelas", "guru_piket"])
          ? [
              { label: "Jadwal Guru Mengajar", href: "/jadwal-guru-mengajar" },
              { label: "Jadwal Wali Kelas", href: "/jadwal-wali-kelas" },
            ]
          : []),
      ],
    },
    ...(ekstraSubItems.length > 0
      ? [
          {
            icon: <SportsSoccerIcon fontSize="small" />,
            label: "Ekstrakurikuler",
            subItems: ekstraSubItems,
          },
        ]
      : []),
    ...(canAccessPklMenu || canAccessPklSchedule || isKaprodi
      ? [
          {
            icon: <WorkIcon fontSize="small" />,
            label: "PKL",
            subItems: [
              ...(canAccessPklMenu
                ? [{ label: "Registrasi", href: "/pkl/registrasi" }]
                : []),
              ...(isKaprodi
                ? [{ label: "TP PKL (Jurusan)", href: "/pkl/tp" }]
                : []),
              ...(canAccessPklSchedule
                ? [
                    { label: "Pelaksanaan Jam PKL", href: "/pkl/jadwal-jam" },
                    { label: "Presensi Peserta PKL", href: "/pkl/presensi" },
                    { label: "Logbook Harian", href: "/pkl/logbook" },
                    ...(!isSiswaEkstra
                      ? [
                          { label: "Nilai PKL", href: "/pkl/nilai" },
                          { label: "Rapor PKL", href: "/pkl/rapor" },
                        ]
                      : []),
                  ]
                : []),
            ],
          },
        ]
      : []),
    ...(canAccessAnnouncements || canAccessSchoolInfo
      ? [
          {
            icon: <BusinessIcon fontSize="small" />,
            label: "Sekolah",
            subItems: [
              ...(canAccessAnnouncements
                ? [{ label: "Pengumuman", href: "/announcements" }]
                : []),
              ...(canAccessSchoolInfo
                ? [{ label: "Informasi Sekolah", href: "/school-informations" }]
                : []),
            ],
          },
        ]
      : []),
    ...(!hideUsersMenu
      ? [
          {
            icon: <PeopleIcon fontSize="small" />,
            label: "Pengguna",
            subItems: [
              { label: "Pegawai", href: "/employees" },
              { label: "Siswa", href: "/students" },
              { label: "Orang Tua", href: "/parents" },
              { label: "Pembimbing Kerja Praktik", href: "/pembimbing-pkl" },
            ],
          },
        ]
      : []),
    {
      icon: <SettingsIcon fontSize="small" />,
      label: "Pengaturan",
      subItems: [
        { label: "Profile", href: "/dashboard-profile" },
      ],
    },
    { icon: <HelpIcon fontSize="small" />, label: "Help & Support", href: "#" },
  ];

  const textVisibilityClass = clsx(
    "transition-opacity duration-200",
    isSidebarOpen ? "opacity-100 block" : "opacity-0 hidden",
  );

  return (
    <>
      {isSidebarOpen && (
        <div
          onClick={handleSidebarToggle}
          className="fixed inset-0 bg-black/20 backdrop-blur-xs z-40 md:hidden"
        />
      )}

      <aside
        className={clsx(
          "h-screen transition-all ease-in-out duration-300 flex flex-col justify-between border-r",
          "fixed inset-y-0 left-0 z-50 md:relative md:translate-x-0",
          "bg-theme-primary text-secondary-txt border-light-dark",
          isSidebarOpen
            ? "w-64 translate-x-0"
            : "-translate-x-full md:w-20 md:translate-x-0",
        )}
      >
        <LogoSidebar isSidebarOpen={isSidebarOpen} />
        <BaseMenu>
          <p
            className={clsx(
              "px-3 text-[10px] font-bold uppercase tracking-widest mb-2 whitespace-nowrap text-secondary-txt/60",
              textVisibilityClass,
            )}
          >
            Main Menu
          </p>
          <nav className="space-y-1.5">
            {menuItems.map((item, index) => (
              <ItemMenu key={index} item={item} />
            ))}
          </nav>
        </BaseMenu>

        <div className="p-4 border-t shrink-0 overflow-hidden border-light-dark bg-theme-secondary/40">
          <div className="flex items-center justify-between gap-2">
            <div
              onClick={() => navigate("/dashboard-profile")}
              className="flex items-center gap-3 whitespace-nowrap cursor-pointer hover:opacity-80 transition-opacity"
              title="Lihat Profil Saya"
            >
              <Avatar
                src={getProfilePhotoUrl(user?.profile_url)}
                alt={user?.full_name || "Profile"}
                sx={{ width: 38, height: 38, bgcolor: "primary.main", fontWeight: 700, fontSize: "0.875rem" }}
              >
                {user?.full_name ? user.full_name.charAt(0).toUpperCase() : "U"}
              </Avatar>
              <div className={clsx("flex flex-col", textVisibilityClass)}>
                <span className="font-semibold text-sm leading-tight block truncate w-28 text-primary-txt">
                  {user?.full_name || "Pengguna"}
                </span>
                <span className="text-xs truncate w-28 mt-0.5 text-secondary-txt/70">
                  {activeRole ? activeRole.toUpperCase() : (user?.identifier || "-")}
                </span>
              </div>
            </div>

            {isSidebarOpen && (
              <button
                onClick={handleLogout}
                title="Logout"
                className="p-2 rounded-xl transition-all shrink-0 text-secondary-txt/60 hover:text-red-500 hover:bg-red-500/10 cursor-pointer"
              >
                <LogoutIcon fontSize="small" />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};

export default SidebarApp;
