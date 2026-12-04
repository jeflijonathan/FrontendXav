import React from "react";
import { Button, Box, Typography, CircularProgress } from "@mui/material";
import { BaseDialog, DialogHeader, DialogBody, DialogFooter } from "@components/Dialog";
import { useDetailTP } from "./hook/useDetailTP";
import DetailTPContentDialog from "./DetailTPContentDialog";

interface DetailTPCardDialogProps {
  id: string;
  isOpen: boolean;
  onClose: () => void;
}

const DetailTPCardDialog: React.FC<DetailTPCardDialogProps> = ({ id, isOpen, onClose }) => {
  const { detail, isLoading } = useDetailTP(id, isOpen);

  return (
    <BaseDialog isOpen={isOpen} onClose={onClose} maxWidth="sm">
      <DialogHeader title="Detail Tujuan Pembelajaran" onClose={onClose} />
      <DialogBody>
        {isLoading && !detail ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
            <CircularProgress size={28} />
          </Box>
        ) : !detail ? (
          <Box sx={{ textAlign: "center", py: 6 }}>
            <Typography variant="body2" color="text.secondary">
              Data Tujuan Pembelajaran tidak ditemukan
            </Typography>
          </Box>
        ) : (
          <DetailTPContentDialog detail={detail} />
        )}
      </DialogBody>
      <DialogFooter>
        <Button
          variant="contained"
          color="primary"
          onClick={onClose}
          disableElevation
          sx={{ borderRadius: "8px", textTransform: "none", px: 3 }}
        >
          Tutup
        </Button>
      </DialogFooter>
    </BaseDialog>
  );
};

export default DetailTPCardDialog;
