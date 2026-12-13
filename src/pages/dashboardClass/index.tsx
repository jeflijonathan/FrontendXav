import { DashboardHeader } from "@components/Headers";
import { Box, Button, Tab, Tabs } from "@mui/material";
import { Add, ClassOutlined, MeetingRoomOutlined } from "@mui/icons-material";
import { useState } from "react";
import ClassTable from "./List/ClassTable";
import CreateClassCardDialog from "./Create/CreateClassCardDialog";
import RoomListTable from "./Room/RoomListTable";

const DashboardClass = () => {
    const [activeTab, setActiveTab] = useState<number>(0);
    const [isCreateMasterOpen, setIsCreateMasterOpen] = useState(false);
    const [isCreateRoomOpen, setIsCreateRoomOpen] = useState(false);

    return (
        <>
            <DashboardHeader
                title="Data Kelas & Ruang Kelas"
                description="Kelola Master Kelas secara terpisah agar tidak duplikat, lalu tambahkan Ruang Kelas per periode dengan memilih ID Kelas"
            >
                {activeTab === 0 ? (
                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={<Add />}
                        onClick={() => setIsCreateMasterOpen(true)}
                        sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 600 }}
                    >
                        Tambah Master Kelas
                    </Button>
                ) : (
                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={<Add />}
                        onClick={() => setIsCreateRoomOpen(true)}
                        sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 600 }}
                    >
                        Tambah Ruang Kelas
                    </Button>
                )}
            </DashboardHeader>

            <Box
                sx={{
                    mb: 2.5,
                    borderBottom: 1,
                    borderColor: "divider",
                }}
            >
                <Tabs
                    value={activeTab}
                    onChange={(_, val) => setActiveTab(val)}
                    sx={{
                        "& .MuiTab-root": {
                            textTransform: "none",
                            fontWeight: 700,
                            minHeight: 44,
                        },
                    }}
                >
                    <Tab
                        icon={<ClassOutlined fontSize="small" />}
                        iconPosition="start"
                        label="Master Kelas (Input Kelas)"
                    />
                    <Tab
                        icon={<MeetingRoomOutlined fontSize="small" />}
                        iconPosition="start"
                        label="Ruang Kelas (Per Periode)"
                    />
                </Tabs>
            </Box>

            {activeTab === 0 ? (
                <>
                    <ClassTable />
                    <CreateClassCardDialog
                        isOpen={isCreateMasterOpen}
                        onClose={() => setIsCreateMasterOpen(false)}
                    />
                </>
            ) : (
                <RoomListTable
                    isCreateOpen={isCreateRoomOpen}
                    onCloseCreate={() => setIsCreateRoomOpen(false)}
                />
            )}
        </>
    );
};

export default DashboardClass;
