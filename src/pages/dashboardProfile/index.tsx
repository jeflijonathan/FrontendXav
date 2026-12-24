import useAuthStore from "@common/store/useAuthStore";
import { getCookie } from "@utils/cookie";
import EmployeeProfile from "./EmployeeProfile/EmployeeProfile";
import StudentProfile from "./StudentProfile/StudentProfile";
import PklProfile from "./PklProfile/PklProfile";
import ParentProfile from "./ParentProfile/ParentProfile";

const DashboardProfile = () => {
    const { activeRole, user } = useAuthStore();
    const cookieRole = getCookie("active_role");

    const currentRole = (
        activeRole ||
        cookieRole ||
        user?.active_role ||
        (user?.user_type === "employee"
            ? "guru"
            : user?.user_type === "pkl"
            ? "pembimbing_iduka"
            : "student") ||
        ""
    ).toLowerCase().trim();

    const listProfileComponents = [
        {
            role: ["orang_tua", "parent"],
            component: <ParentProfile />
        },
        {
            role: ["pembimbing_iduka", "pkl"],
            component: <PklProfile />
        },
        {
            role: ["student", "pengurus kelas"],
            component: <StudentProfile />
        },
        {
            role: ["kurikulum", "guru", "walikelas", "tu", "admin", "superadmin", "employee"],
            component: <EmployeeProfile />
        }
    ];

    const matched = listProfileComponents.find((item) =>
        item.role.some((r) => r.toLowerCase() === currentRole)
    );

    if (matched) return matched.component;
    if (user?.user_type === "parent") return <ParentProfile />;
    if (user?.user_type === "pkl") return <PklProfile />;
    return user?.user_type === "employee" ? <EmployeeProfile /> : <StudentProfile />;
};

export default DashboardProfile;
