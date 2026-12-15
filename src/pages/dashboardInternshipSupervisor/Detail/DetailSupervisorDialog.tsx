import React from "react";
import { Button, Divider, Stack, Typography } from "@mui/material";
import { BaseDialog, DialogBody, DialogFooter, DialogHeader } from "@components/Dialog";
import type { InternshipSupervisorModel } from "@api/internshipSupervisor/model";

interface DetailSupervisorDialogProps {
    item: InternshipSupervisorModel | null;
    onClose: () => void;
}

const DetailSupervisorDialog: React.FC<DetailSupervisorDialogProps> = ({ item, onClose }) => {
    return (
        <BaseDialog isOpen={Boolean(item)} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogHeader
                title="Detail Pembimbing Kerja Praktik"
                description={item?.nama_iduka}
                onClose={onClose}
            />
            <DialogBody>
                {item && (
                    <Stack spacing={1.25}>
                        <Typography variant="body2"><strong>Nama IDUKA:</strong> {item.nama_iduka}</Typography>
                        <Typography variant="body2"><strong>Pembimbing IDUKA:</strong> {item.pembimbing_iduka || item.nama_pembimbing_1 || "-"}</Typography>
                        <Typography variant="body2"><strong>Bidang Usaha:</strong> {item.bidang_usaha}</Typography>
                        <Typography variant="body2"><strong>Alamat:</strong> {item.alamat}</Typography>
                        <Typography variant="body2"><strong>Nomor Telepon / Fax:</strong> {item.nomor_telepon}</Typography>
                        <Typography variant="body2"><strong>Nama Pimpinan / Direktur:</strong> {item.nama_pimpinan}</Typography>
                        <Typography variant="body2"><strong>Guru Pembimbing Sekolah:</strong> {item.guru_pembimbing_name || "-"}</Typography>
                        <Divider sx={{ my: 0.5 }} />
                        <Typography variant="body2"><strong>Username:</strong> {item.username}</Typography>
                        <Typography variant="body2"><strong>Email:</strong> {item.email || "-"}</Typography>
                        <Typography variant="body2"><strong>Status:</strong> {item.status ? "Aktif" : "Nonaktif"}</Typography>
                    </Stack>
                )}
            </DialogBody>
            <DialogFooter>
                <Button variant="outlined" onClick={onClose} sx={{ textTransform: "none", borderRadius: 2 }}>
                    Tutup
                </Button>
            </DialogFooter>
        </BaseDialog>
    );
};

export default DetailSupervisorDialog;
