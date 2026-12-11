import { DashboardHeader } from "@components/Headers";
import { Button } from "@mui/material";
import { useState } from "react";
import ParentTable from "./List/ParentTable";
import CreateParentDialog from "./Create/CreateParentDialog";

const DashboardParent = () => {
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    return (
        <>
            <DashboardHeader
                title="Data Orang Tua"
                description="Kelola akun orang tua dan kaitkan dengan akun siswa"
            >
                <Button variant="contained" color="primary" onClick={() => setIsCreateOpen(true)}>
                    Tambah Orang Tua
                </Button>
            </DashboardHeader>
            <ParentTable />
            <CreateParentDialog isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
        </>
    );
};

export default DashboardParent;
