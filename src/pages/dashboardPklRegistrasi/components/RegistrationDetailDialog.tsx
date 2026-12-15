import React from "react";
import { Button, Divider, Stack, Typography } from "@mui/material";
import { BaseDialog, DialogBody, DialogFooter, DialogHeader } from "@components/Dialog";
import type { InternshipRegistrationModel } from "@api/internshipSupervisor/model";

interface RegistrationDetailDialogProps {
    item: InternshipRegistrationModel | null;
    onClose: () => void;
}

const RegistrationDetailDialog: React.FC<RegistrationDetailDialogProps> = ({ item, onClose }) => {
    return (
        <BaseDialog isOpen={Boolean(item)} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogHeader
                title="Detail Peserta PKL"
                description={item?.student?.name || "Informasi peserta dan penempatan IDUKA"}
                onClose={onClose}
            />
            <DialogBody>
                {item && (
                    <Stack spacing={1.25}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            Identitas Peserta PKL
                        </Typography>
                        <Typography variant="body2"><strong>Nama Lengkap:</strong> {item.student?.name || "-"}</Typography>
                        <Typography variant="body2"><strong>Kelas:</strong> {item.student?.class_name || "-"}</Typography>
                        <Typography variant="body2"><strong>NIS / NISN:</strong> {item.student?.nis || "-"} / {item.student?.nisn || "-"}</Typography>
                        <Typography variant="body2"><strong>NIK:</strong> {item.student?.nik || "-"}</Typography>
                        <Typography variant="body2"><strong>Jenis Kelamin:</strong> {item.student?.gender === "L" ? "Laki-laki" : item.student?.gender === "P" ? "Perempuan" : "-"}</Typography>
                        <Typography variant="body2"><strong>Tempat, Tgl Lahir:</strong> {item.student?.birth_place || "-"}, {item.student?.birth_date || "-"}</Typography>
                        <Typography variant="body2"><strong>Golongan Darah:</strong> {item.student?.blood_type || "-"}</Typography>
                        <Typography variant="body2"><strong>No. Telepon:</strong> {item.student?.phone_number || "-"}</Typography>

                        <Divider sx={{ my: 0.75 }} />

                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            Tempat PKL (IDUKA) & Pembimbing
                        </Typography>
                        <Typography variant="body2"><strong>Nama IDUKA:</strong> {item.supervisor?.nama_iduka || "-"}</Typography>
                        <Typography variant="body2"><strong>Bidang Usaha:</strong> {item.supervisor?.bidang_usaha || "-"}</Typography>
                        <Typography variant="body2"><strong>Pimpinan:</strong> {item.supervisor?.nama_pimpinan || "-"}</Typography>
                        <Typography variant="body2"><strong>Pembimbing IDUKA:</strong> {item.pembimbing_iduka || item.supervisor?.pembimbing_iduka || "-"}</Typography>
                        <Typography variant="body2"><strong>Guru Pembimbing Sekolah:</strong> {item.guru_pembimbing_name || item.supervisor?.guru_pembimbing_name || "-"}</Typography>
                        <Typography variant="body2"><strong>Periode PKL:</strong> {item.start_date} s/d {item.end_date} ({item.periode})</Typography>
                        <Typography variant="body2"><strong>Status:</strong> {item.status}</Typography>
                        {item.notes && (
                            <Typography variant="body2"><strong>Catatan:</strong> {item.notes}</Typography>
                        )}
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

export default RegistrationDetailDialog;
