import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Grid,
    Chip,
    Box,
    Divider,
} from "@mui/material";
import type { ParentAccountResponseModel } from "@api/parent/model";
import { formatStudentOptionLabel } from "../hook/useStudentOptions";

interface Props {
    parent: ParentAccountResponseModel;
    isOpen: boolean;
    onClose: () => void;
}

const DetailRow = ({ label, value }: { label: string; value?: string | null }) => (
    <Grid size={{ xs: 12, sm: 6 }}>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
            {label}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {value || "-"}
        </Typography>
    </Grid>
);

const DetailParentDialog = ({ parent, isOpen, onClose }: Props) => {
    return (
        <Dialog open={isOpen} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ fontWeight: 700 }}>Detail Akun Orang Tua</DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    <DetailRow label="Nama Orang Tua" value={parent.name} />
                    <DetailRow label="Username" value={parent.username} />
                    <DetailRow label="NIK" value={parent.nik} />
                    <DetailRow label="Email" value={parent.email} />
                    <DetailRow label="No. Telepon / WA" value={parent.phone_number} />
                    <DetailRow label="Pekerjaan" value={parent.occupation} />
                    <DetailRow label="Penghasilan" value={parent.income} />
                </Grid>

                <Divider sx={{ my: 2 }} />

                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                    Siswa Terkait ({parent.students?.length || 0})
                </Typography>
                {parent.students && parent.students.length > 0 ? (
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                        {parent.students.map((s) => (
                            <Chip
                                key={s.id}
                                label={formatStudentOptionLabel(s)}
                                size="small"
                                color="primary"
                                variant="outlined"
                            />
                        ))}
                    </Box>
                ) : (
                    <Typography variant="body2" color="text.secondary">
                        Belum ada siswa yang dikaitkan.
                    </Typography>
                )}
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 1.5 }}>
                <Button onClick={onClose} variant="contained">
                    Tutup
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default DetailParentDialog;
