import { DashboardHeader } from "@components/Headers";
import TeachingTable from "./List/TeachingTable";

const DashboardTeaching = () => {
    return (
        <>
            <DashboardHeader
                title="Tabel Pengajar"
                description="Satu guru dapat mengajar di banyak kelas dan periode. Setiap guru maksimal mengampu 4 mata pelajaran."
            />

            <TeachingTable />
        </>
    );
};

export default DashboardTeaching;
