import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Chip,
  Divider,
  Button,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { toast } from "react-toastify";
import { FaCamera } from "react-icons/fa";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ReplayIcon from "@mui/icons-material/Replay";
import Loader from "../../components/common/Loader";
import CardHeading from "../../components/common/CardHeading";
import { useNavigate, useLocation } from "react-router-dom";
import {
  viewVideoAndAudio,
} from "../../services/reportincedentservice";
import {
  actionGrievanceStatus,
} from "../../services/grievanceServices";
import { encryptPayload } from "../../crypto/encryption";

const GrievanceDetailsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [grievance, setGrievance] = useState(null);

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState(null);

  useEffect(() => {
    if (location.state?.grievanceList) {
      setGrievance(location.state.grievanceList);
    }
  }, [location.state]);

  const getStatusChip = (status) => {
    const config = {
      PENDING: { color: "warning", label: "Pending" },
      RESOLVE: { color: "success", label: "Resolved" },
      REJECT: { color: "error", label: "Rejected" },
    };
    const s = config[status?.toUpperCase()] || {
      color: "default",
      label: status,
    };
    return (
      <Chip
        label={s.label}
        color={s.color}
        size="small"
        variant="filled"
        sx={{ fontWeight: "bold" }}
      />
    );
  };

  const handleViewFile = async (filePath) => {
    try {
      if (!filePath) return toast.error("No file found");
      const payload = { moduleName: "SHAKTISHREE_DOCUMENT", filePath };
      const response = await viewVideoAndAudio(payload);
      const blob = new Blob([response.data]);
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
    } catch (err) {
      toast.error("Error opening file");
    }
  };

  // 🔹 Open confirmation dialog
  const handleResolve = (actionType) => {
    setSelectedAction(actionType);
    setDialogOpen(true);
  };

  // 🔹 Confirm action (Resolve / Reject)
  const handleDialogConfirm = async () => {
    if (!selectedAction || !grievance) return;

    setDialogOpen(false);
    setIsLoading(true);

    try {
      const payload = {
        grvId: grievance.grvId,
        status:selectedAction
      };

      const encryptedPayload = encryptPayload(payload);
      const response = await actionGrievanceStatus(encryptedPayload);

      if (response.data?.outcome) {
        toast.success(
          response.data?.message || `successful`
        );
        navigate("/grv/grievance-list");
      } else {
        toast.error("Action failed");
      }
    } catch (err) {
      console.error("Error:", err);
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
      setSelectedAction(null);
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedAction(null);
  };

  const handleBack = () => navigate("/grv/grievance-list");

  if (isLoading) return <Loader />;

  if (!grievance) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>No grievance data found.</Typography>
      </Box>
    );
  }

  return (
  //  {isloading && <Loader />}
         <div className="p-3 bg-white shadow-md rounded-lg border border-gray-200 mb-4">
           {/* <CardHeading props={"   Add Event"} /> */}
      <CardHeading props="Grievance Details" />

      <Box sx={{ mt: 3, lineHeight: 1.8 }}>
        <Typography>
          <b>Category:</b> {grievance.categoryName}
        </Typography>
        <Typography>
          <b>Sub Category:</b> {grievance.subCategoryName}
        </Typography>
        <Typography>
          <b>Complainant Name:</b> {grievance.complainantName}
        </Typography>
        <Typography>
          <b>Contact No:</b> {grievance.contactNo}
        </Typography>
        {/* <Typography>
          <b>Email:</b> {grievance.emailId}
        </Typography> */}
        <Typography>
          <b>Address:</b> {grievance.complainantAddress}
        </Typography>
        <Typography>
          <b>Issue Date:</b> {grievance.issueDate}
        </Typography>
        <Typography>
          <b>Remarks:</b> {grievance.remarks}
        </Typography>
        <Typography sx={{ mt: 1 }}>
          <b>Status:</b> {getStatusChip(grievance.status)}
        </Typography>
      </Box>

      <Divider sx={{ my: 3 }} />

      <Box
        sx={{
          display: "flex",
          gap: 4,
          flexWrap: "wrap",
          alignItems: "flex-start",
        }}
      >
        {grievance.identityCardPath && (
          <Box>
            <Typography fontWeight="bold" gutterBottom>
              Identity Card
            </Typography>
            <Tooltip title="View Identity Card">
              <IconButton
                color="primary"
                onClick={() => handleViewFile(grievance.identityCardPath)}
                sx={{
                  backgroundColor: "#e3f2fd",
                  borderRadius: "8px",
                  width: 36,
                  height: 36,
                  "&:hover": { backgroundColor: "#bbdefb" },
                }}
              >
                <FaCamera size={18} />
              </IconButton>
            </Tooltip>
          </Box>
        )}

        {Array.isArray(grievance.evidenceFiles) && grievance.evidenceFiles.length > 0 && (
          <Box>
            <Typography fontWeight="bold" gutterBottom>
              Evidence Files
            </Typography>
            {grievance.evidenceFiles.map((file, idx) => (
              <Box
                key={idx}
                display="flex"
                alignItems="center"
                gap={2}
                sx={{ mb: 1 }}
              >
                <Typography variant="body2">{file.fileName}</Typography>
                <Tooltip title="View File">
                  <IconButton
                    color="primary"
                    onClick={() => handleViewFile(file.filePath)}
                    sx={{
                      backgroundColor: "#e3f2fd",
                      borderRadius: "8px",
                      width: 36,
                      height: 36,
                      "&:hover": { backgroundColor: "#bbdefb" },
                    }}
                  >
                    <FaCamera size={18} />
                  </IconButton>
                </Tooltip>
              </Box>
            ))}
          </Box>
        )}
      </Box>

      <Divider sx={{ my: 3 }} />



      <Box
        sx={{
          display: "flex",
          gap: 2,
          mt: 2,
          justifyContent: "center",
          flexWrap: "wrap",
        }}
      >
        {grievance.status === "PENDING" && (
          <>
            <Button
              variant="contained"
              color="success"
              startIcon={<CheckCircleIcon />}
              onClick={() => handleResolve("RESOLVE")}
              sx={{
                textTransform: "uppercase",
                fontWeight: "bold",
                px: 3,
                borderRadius: 1,
              }}
            >
              Resolve
            </Button>

            <Button
              variant="contained"
              color="warning"
              startIcon={<ReplayIcon />}
              onClick={() => handleResolve("REJECT")}
              sx={{
                textTransform: "uppercase",
                fontWeight: "bold",
                px: 3,
                borderRadius: 1,
              }}
            >
              Reject
            </Button>
          </>
        )}

        <Button
          variant="contained"
          color="error"
          onClick={handleBack}
          sx={{
            fontWeight: "bold",
            px: 4,
            borderRadius: 1,
          }}
        >
          Back
        </Button>
      </Box>



      {/* ✅ Confirmation Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleDialogClose}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: "bold" }}>
          Confirm {selectedAction === "RESOLVE" ? "Resolution" : "Rejection"}
        </DialogTitle>
        <DialogContent dividers>
          <Typography>
            Are you sure, you want to{" "}
            <b>{selectedAction?.toLowerCase()}</b> this grievance?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose} color="error" variant="contained">
            Cancel
          </Button>
          <Button
            onClick={handleDialogConfirm}
            color={
              selectedAction === "RESOLVE" ? "success" : "warning"
            }
            variant="contained"
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default GrievanceDetailsPage;
