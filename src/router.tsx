import { createBrowserRouter } from "react-router-dom";
import DashboardLayout from "./common/layouts/DashboardLayout";
import DashboardPage from "./pages/Dashboard/DashboardPage";
import DashboardSchoolInformation from "@pages/dashboardSchoolInformation";
import Home from "./pages/Home";
import Login from "./pages/Auth/Login";
import LoginPegawai from "./pages/Auth/LoginPegawai";
import LoginSiswa from "./pages/Auth/LoginSiswa";
import LoginOrangTua from "./pages/Auth/LoginOrangTua";
import LoginPkl from "./pages/Auth/LoginPkl";
import ForgotPassword from "./pages/Auth/ForgotPassword";
import DashboardEmployee from "@pages/dashboardEmployee";
import DashboardStudent from "@pages/dashboardStudent";
import DashboardParent from "@pages/dashboardParent";
import DashboardInternshipSupervisor from "@pages/dashboardInternshipSupervisor";
import DashboardPklRegistrasi from "@pages/dashboardPklRegistrasi";
import DashboardPklSchedule from "@pages/dashboardPklSchedule";
import DashboardPklAttendance from "@pages/dashboardPklAttendance";
import DashboardPklLogbook from "@pages/dashboardPklLogbook";
import DashboardPklGrades from "@pages/dashboardPklGrades";
import DashboardPklRapor from "@pages/dashboardPklRapor";
import DashboardPklTp from "@pages/dashboardPklTp";
import DashboardStudentGrades from "@pages/dashboardStudentGrades";
import DashboardAnnouncement from "@pages/dashboardAnnouncement";
import DashboardUploadFile from "@pages/dashboardUploadFile";
import DashboardRosterJam from "@pages/dashboardRosterJam";
import DashboardMajor from "@pages/dashboardMajor";
import DashboardClass from "@pages/dashboardClass";
import DashboardTeaching from "@pages/dashboardTeaching";
import DashboardCategorySubject from "@pages/dashboardCategorySubject";
import DashboardCategoryExtra from "@pages/dashboardCategoryExtra";
import DashboardSubject from "@pages/dashboardSubject";
import DashboardAcademicCalendar from "@pages/dashboardAcademicCalendar";
import DashboardEffectiveHours from "@pages/dashboardEffectiveHours";
import DashboardSchedule from "@pages/dashboardSchedule";
import JadwalPiketPage from "@pages/dashboardSchedule/JadwalPiketPage";
import JadwalGuruMengajarPage from "@pages/dashboardSchedule/JadwalGuruMengajarPage";
import JadwalWaliKelasPage from "@pages/dashboardSchedule/JadwalWaliKelasPage";
import DataEkstrakurikulerPage from "@pages/dashboardExtracurricular/DataEkstrakurikuler/DataEkstrakurikulerPage";
import KelolaPesertaPage from "@pages/dashboardExtracurricular/KelolaPeserta/KelolaPesertaPage";
import KehadiranEkstraPage from "@pages/dashboardExtracurricular/Kehadiran/KehadiranEkstraPage";
import InputNilaiPage from "@pages/dashboardExtracurricular/InputNilai/InputNilaiPage";
import RegistrasiEkstraPage from "@pages/dashboardExtracurricular/Registrasi/RegistrasiEkstraPage";
import EkstrakurikulerSayaPage from "@pages/dashboardExtracurricular/EkstrakurikulerSaya/EkstrakurikulerSayaPage";
import ScanKehadiranEkstraPage from "@pages/dashboardExtracurricular/ScanKehadiran/ScanKehadiranEkstraPage";
import JadwalEkstraPage from "@pages/dashboardExtracurricular/JadwalEkstra/JadwalEkstraPage";
import RaporPage from "@pages/dashboardRapor/RaporPage";
import DashboardAttendance from "@pages/dashboardAttendance";
import DashboardDailyAttendance from "@pages/dashboardDailyAttendance";
import DashboardLeaveLetters from "@pages/dashboardLeaveLetters";
import DashboardProfile from "@pages/dashboardProfile";
import DashboardAcademicScore from "@pages/dashboardAcademicScore";
import DashboardPengurusKelas from "@pages/dashboardPengurusKelas";
import { ProtectedRoute } from "./common/components/Auth/ProtectedRoute";
import { GuestRoute } from "./common/components/Auth/GuestRoute";

const routes = createBrowserRouter([
  {
    path: "/",
    element: (
      <GuestRoute>
        <Home />
      </GuestRoute>
    ),
  },
  {
    path: "/login",
    element: (
      <GuestRoute>
        <Login />
      </GuestRoute>
    ),
  },
  {
    path: "/login/pegawai",
    element: (
      <GuestRoute>
        <LoginPegawai />
      </GuestRoute>
    ),
  },
  {
    path: "/login/siswa",
    element: (
      <GuestRoute>
        <LoginSiswa />
      </GuestRoute>
    ),
  },
  {
    path: "/login/orang-tua",
    element: (
      <GuestRoute>
        <LoginOrangTua />
      </GuestRoute>
    ),
  },
  {
    path: "/login/pkl",
    element: (
      <GuestRoute>
        <LoginPkl />
      </GuestRoute>
    ),
  },
  {
    path: "/forgot-password",
    element: (
      <GuestRoute>
        <ForgotPassword />
      </GuestRoute>
    ),
  },
  {
    path: "/reset-password",
    element: (
      <GuestRoute>
        <ForgotPassword />
      </GuestRoute>
    ),
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: "/dashboard",
        element: <DashboardPage />,
      },
      {
        path: "/employees",
        element: (
          <ProtectedRoute allowedRoles={["TU", "kurikulum"]}>
            <DashboardEmployee />
          </ProtectedRoute>
        ),
      },
      {
        path: "/students",
        element: (
          <ProtectedRoute allowedRoles={["TU", "kurikulum"]}>
            <DashboardStudent />
          </ProtectedRoute>
        ),
      },
      {
        path: "/parents",
        element: (
          <ProtectedRoute allowedRoles={["TU", "kurikulum", "admin", "superadmin"]}>
            <DashboardParent />
          </ProtectedRoute>
        ),
      },
      {
        path: "/pembimbing-pkl",
        element: (
          <ProtectedRoute allowedRoles={["TU", "kurikulum", "waka_kurikulum", "admin", "superadmin"]}>
            <DashboardInternshipSupervisor />
          </ProtectedRoute>
        ),
      },
      {
        path: "/pkl/registrasi",
        element: (
          <ProtectedRoute
            allowedRoles={[
              "TU",
              "kurikulum",
              "waka_kurikulum",
              "guru_pembimbing",
              "kaprodi",
              "kepala_sekolah",
              "admin",
              "superadmin",
            ]}
          >
            <DashboardPklRegistrasi />
          </ProtectedRoute>
        ),
      },
      {
        path: "/pkl/jadwal-jam",
        element: (
          <ProtectedRoute
            allowedRoles={[
              "TU",
              "kurikulum",
              "waka_kurikulum",
              "guru_pembimbing",
              "pembimbing_iduka",
              "pembimbing_pkl",
              "kaprodi",
              "kepala_sekolah",
              "admin",
              "superadmin",
              "siswa",
              "student",
            ]}
          >
            <DashboardPklSchedule />
          </ProtectedRoute>
        ),
      },
      {
        path: "/pkl/presensi",
        element: (
          <ProtectedRoute
            allowedRoles={[
              "TU",
              "kurikulum",
              "waka_kurikulum",
              "guru_pembimbing",
              "pembimbing_iduka",
              "pembimbing_pkl",
              "kaprodi",
              "kepala_sekolah",
              "admin",
              "superadmin",
              "siswa",
              "student",
            ]}
          >
            <DashboardPklAttendance />
          </ProtectedRoute>
        ),
      },
      {
        path: "/pkl/logbook",
        element: (
          <ProtectedRoute
            allowedRoles={[
              "TU",
              "kurikulum",
              "waka_kurikulum",
              "guru_pembimbing",
              "pembimbing_iduka",
              "pembimbing_pkl",
              "kaprodi",
              "kepala_sekolah",
              "admin",
              "superadmin",
              "siswa",
              "student",
            ]}
          >
            <DashboardPklLogbook />
          </ProtectedRoute>
        ),
      },
      {
        path: "/pkl/tp",
        element: (
          <ProtectedRoute allowedRoles={["kaprodi"]}>
            <DashboardPklTp />
          </ProtectedRoute>
        ),
      },
      {
        path: "/pkl/rapor",
        element: (
          <ProtectedRoute
            allowedRoles={[
              "TU",
              "kurikulum",
              "waka_kurikulum",
              "guru_pembimbing",
              "pembimbing_iduka",
              "pembimbing_pkl",
              "kaprodi",
              "wali_kelas",
              "walikelas",
              "kepala_sekolah",
              "admin",
              "superadmin",
              "siswa",
              "student",
            ]}
          >
            <DashboardPklRapor />
          </ProtectedRoute>
        ),
      },
      {
        path: "/pkl/nilai",
        element: (
          <ProtectedRoute
            allowedRoles={[
              "TU",
              "kurikulum",
              "waka_kurikulum",
              "guru_pembimbing",
              "pembimbing_iduka",
              "pembimbing_pkl",
              "kaprodi",
              "kepala_sekolah",
              "admin",
              "superadmin",
              "siswa",
              "student",
            ]}
          >
            <DashboardPklGrades />
          </ProtectedRoute>
        ),
      },
      {
        path: "/majors",
        element: (
          <ProtectedRoute allowedRoles={["tu", "kepala_sekolah", "kurikulum", "waka_kurikulum"]}>
            <DashboardMajor />
          </ProtectedRoute>
        ),
      },
      {
        path: "/uploads",
        element: <DashboardUploadFile />,
      },
      {
        path: "/classes",
        element: (
          <ProtectedRoute allowedRoles={["tu", "kepala_sekolah", "kurikulum", "waka_kurikulum"]}>
            <DashboardClass />
          </ProtectedRoute>
        ),
      },
      {
        path: "/teaching-staff",
        element: (
          <ProtectedRoute allowedRoles={["kepala_sekolah", "kurikulum", "admin", "superadmin"]}>
            <DashboardTeaching />
          </ProtectedRoute>
        ),
      },
      {
        path: "/category-subjects",
        element: (
          <ProtectedRoute allowedRoles={["tu", "kepala_sekolah", "kurikulum", "waka_kurikulum"]}>
            <DashboardCategorySubject />
          </ProtectedRoute>
        ),
      },
      {
        path: "/category-extras",
        element: (
          <ProtectedRoute allowedRoles={["tu", "kepala_sekolah", "kurikulum", "waka_kurikulum"]}>
            <DashboardCategoryExtra />
          </ProtectedRoute>
        ),
      },
      {
        path: "/subjects",
        element: (
          <ProtectedRoute allowedRoles={["tu", "kepala_sekolah", "kurikulum", "waka_kurikulum"]}>
            <DashboardSubject />
          </ProtectedRoute>
        ),
      },
      {
        path: "/school-informations",
        element: (
          <ProtectedRoute
            allowedRoles={["kurikulum", "kepala_sekolah", "tu", "admin", "superadmin"]}
          >
            <DashboardSchoolInformation />
          </ProtectedRoute>
        ),
      },
      {
        path: "/announcements",
        element: (
          <ProtectedRoute
            allowedRoles={[
              "kurikulum",
              "kepala_sekolah",
              "tu",
              "kesiswaan",
              "admin",
              "superadmin",
            ]}
          >
            <DashboardAnnouncement />
          </ProtectedRoute>
        ),
      },
      {
        path: "/roster-jam",
        element: (
          <ProtectedRoute allowedRoles={["kepala_sekolah", "kurikulum", "admin", "superadmin"]}>
            <DashboardRosterJam />
          </ProtectedRoute>
        ),
      },
      {
        path: "/kalender-akademik",
        element: <DashboardAcademicCalendar />,
      },
      {
        path: "/alokasi-jp",
        element: (
          <ProtectedRoute allowedRoles={["kepala_sekolah", "kurikulum", "admin", "superadmin"]}>
            <DashboardEffectiveHours />
          </ProtectedRoute>
        ),
      },
      {
        path: "/jadwal-pelajaran",
        element: <DashboardSchedule />,
      },
      {
        path: "/jadwal-piket",
        element: <JadwalPiketPage />,
      },
      {
        path: "/jadwal-guru-mengajar",
        element: (
          <ProtectedRoute
            allowedRoles={[
              "guru",
              "teacher",
              "wali_kelas",
              "walikelas",
              "guru_pembimbing",
              "kaprodi",
              "kurikulum",
              "waka_kurikulum",
              "kepala_sekolah",
              "tu",
              "kesiswaan",
              "admin",
              "superadmin",
            ]}
          >
            <JadwalGuruMengajarPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/jadwal-wali-kelas",
        element: (
          <ProtectedRoute
            allowedRoles={[
              "guru",
              "teacher",
              "wali_kelas",
              "walikelas",
              "guru_pembimbing",
              "kaprodi",
              "kurikulum",
              "waka_kurikulum",
              "kepala_sekolah",
              "tu",
              "kesiswaan",
              "admin",
              "superadmin",
            ]}
          >
            <JadwalWaliKelasPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/ekstrakurikuler/registrasi",
        element: (
          <ProtectedRoute allowedRoles={["siswa", "student"]}>
            <RegistrasiEkstraPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/ekstrakurikuler/saya",
        element: (
          <ProtectedRoute allowedRoles={["siswa", "student"]}>
            <EkstrakurikulerSayaPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/ekstrakurikuler/jadwal",
        element: (
          <ProtectedRoute allowedRoles={["siswa", "student"]}>
            <JadwalEkstraPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/ekstrakurikuler/scan",
        element: (
          <ProtectedRoute allowedRoles={["siswa", "student"]}>
            <ScanKehadiranEkstraPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/ekstrakurikuler/peserta",
        element: (
          <ProtectedRoute allowedRoles={["guru", "teacher", "kurikulum", "waka_kurikulum", "admin", "superadmin"]}>
            <KelolaPesertaPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/ekstrakurikuler/kehadiran",
        element: (
          <ProtectedRoute allowedRoles={["guru", "teacher", "kurikulum", "waka_kurikulum", "admin", "superadmin"]}>
            <KehadiranEkstraPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/ekstrakurikuler/nilai",
        element: (
          <ProtectedRoute allowedRoles={["guru", "teacher", "kurikulum", "waka_kurikulum", "admin", "superadmin"]}>
            <InputNilaiPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/ekstrakurikuler/data",
        element: (
          <ProtectedRoute allowedRoles={["kurikulum", "waka_kurikulum", "admin", "superadmin"]}>
            <DataEkstrakurikulerPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/pengurus-kelas",
        element: (
          <ProtectedRoute allowedRoles={["guru", "teacher"]}>
            <DashboardPengurusKelas />
          </ProtectedRoute>
        ),
      },
      {
        path: "/nilai-siswa",
        element: (
          <ProtectedRoute allowedRoles={["siswa", "student"]}>
            <DashboardStudentGrades />
          </ProtectedRoute>
        ),
      },
      {
        path: "/rapor-siswa",
        element: (
          <ProtectedRoute
            allowedRoles={[
              "guru",
              "teacher",
              "wali_kelas",
              "walikelas",
              "kurikulum",
              "waka_kurikulum",
              "kepala_sekolah",
              "admin",
              "superadmin",
            ]}
          >
            <RaporPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/presensi-siswa",
        element: (
          <ProtectedRoute allowedRoles={["guru", "siswa", "student"]}>
            <DashboardAttendance />
          </ProtectedRoute>
        ),
      },
      {
        path: "/nilai-akademik",
        element: (
          <ProtectedRoute allowedRoles={["guru"]}>
            <DashboardAcademicScore />
          </ProtectedRoute>
        ),
      },
      {
        path: "/surat-izin",
        element: (
          <ProtectedRoute
            allowedRoles={[
              "siswa",
              "student",
              "orang_tua",
              "parent",
              "pengurus_kelas",
              "guru_piket",
              "wali_kelas",
              "walikelas",
              "kurikulum",
              "kesiswaan",
              "kepala_sekolah",
              "admin",
              "superadmin",
              "TU",
              "tu",
            ]}
          >
            <DashboardLeaveLetters />
          </ProtectedRoute>
        ),
      },
      {
        path: "/buku-induk-kehadiran",
        element: (
          <ProtectedRoute
            allowedRoles={[
              "orang_tua",
              "parent",
              "pengurus_kelas",
              "guru_piket",
              "wali_kelas",
              "walikelas",
              "kurikulum",
              "kesiswaan",
              "kepala_sekolah",
              "admin",
              "superadmin",
              "TU",
              "tu",
            ]}
          >
            <DashboardDailyAttendance />
          </ProtectedRoute>
        ),
      },
      {
        path: "/dashboard-profile",
        element: <DashboardProfile />,
      },
      {
        path: "/dashboardProfile",
        element: <DashboardProfile />,
      },
      {
        path: "/profile",
        element: <DashboardProfile />,
      },
    ],
  },
]);

export default routes;
