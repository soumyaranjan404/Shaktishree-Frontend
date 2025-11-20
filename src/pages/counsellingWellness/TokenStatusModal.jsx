import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box
} from "@mui/material";
import { toast } from "react-toastify";
import Loader from "../../components/common/Loader";
import { encryptPayload } from "../../crypto/encryption";
import { checkApplicationStatus } from "../../services/Counselling";

const TokenStatusModal = ({ open, onClose }) => {
  const [token, setToken] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleCheckStatus = async () => {
    if (!token.trim()) {
      toast.error("Please enter token number");
      return;
    }

    try {
      setIsLoading(true);
      const cipherText = encryptPayload(token.trim());

      const res = await checkApplicationStatus(cipherText);

      if (!res?.data?.outcome) {
        toast.error(res?.data?.message || "Invalid token");
        return;
      }

      setResult(res?.data?.data);

    } catch (err) {
      console.error(err);
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const resetAndClose = () => {
    setToken("");
    setResult(null);
    onClose();
  };

  return (
    <>
      {isLoading && <Loader />}

      <Dialog open={open} onClose={resetAndClose} maxWidth="sm" fullWidth>
        <DialogTitle>Counsellor Form Status</DialogTitle>

        <DialogContent dividers>
          {!result ? (
            <>
              <TextField
                fullWidth
                label="Enter Token Number"
                size="small"
                value={token}
                onChange={(e) => setToken(e.target.value)}
              />

              {/* <Typography className="text-sm text-gray-500 mt-2">
                Please enter your token number.
              </Typography> */}
            </>
          ) : (
            <Box className="p-3">
              <Typography variant="h6">
                Status: <strong>{result.status}</strong>
              </Typography>
              <Typography className="mt-2">
                Remarks: {result.remarks || "N/A"}
              </Typography>
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          <Button color="error" variant="contained" onClick={resetAndClose}>Close</Button>

          {!result && (
            <Button variant="contained" color="success" onClick={handleCheckStatus}>
              Check Status
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
};

export default TokenStatusModal;
