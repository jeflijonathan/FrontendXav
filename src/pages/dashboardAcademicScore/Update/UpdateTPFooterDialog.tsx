import { DialogFooter } from "@components/Dialog";
import { Button } from "@mui/material";
import useUpdateTP from "./hook/useUpdateTP";

const UpdateTPFooterDialog = ({ id, onClose }: { id: string; onClose: () => void }) => {
  const { handleUpdate, isLoading } = useUpdateTP(onClose);

  return (
    <DialogFooter>
      <Button
        variant="outlined"
        onClick={onClose}
        disabled={isLoading}
        sx={{ borderRadius: "10px", textTransform: "none" }}
      >
        Batal
      </Button>
      <Button
        variant="contained"
        onClick={() => handleUpdate(id)}
        disabled={isLoading}
        color="primary"
        sx={{ borderRadius: "10px", textTransform: "none" }}
      >
        {isLoading ? "Menyimpan..." : "Simpan Perubahan"}
      </Button>
    </DialogFooter>
  );
};

export default UpdateTPFooterDialog;
