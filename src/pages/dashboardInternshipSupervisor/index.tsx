import React, { useState } from "react";
import { Button } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { DashboardHeader } from "@components/Headers";
import SupervisorTable from "./List/SupervisorTable";
import CreateSupervisorDialog from "./Create/CreateSupervisorDialog";

const DashboardInternshipSupervisor: React.FC = () => {
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    return (
        <>
            <DashboardHeader
                title="Data Pembimbing Kerja Praktik"
                description="Kelola identitas IDUKA dan akun login (username/email & password) untuk pembimbing kerja praktik"
            >
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<AddIcon />}
                    onClick={() => setIsCreateOpen(true)}
                >
                    Tambah Pembimbing PKL
                </Button>
            </DashboardHeader>

            <SupervisorTable />
            <CreateSupervisorDialog isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
        </>
    );
};

export default DashboardInternshipSupervisor;
