import React, { useEffect, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Tooltip,
  IconButton,
  Grid,
} from "@mui/material";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import ImageIcon from "@mui/icons-material/Image";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { encryptPayload } from "../../crypto/encryption";
import {
  getMentorById,
  reviewMentor,
  viewCounsellingFile,
} from "../../services/Counselling";
import Loader from "../../components/common/Loader";
import CardHeading from "../../components/common/CardHeading";

const MentorProfile = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const cipherText = location.state?.cipherText;

  const [mentor, setMentor] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [selectedAction, setSelectedAction] = useState("");

  useEffect(() => {
    if (cipherText) fetchMentorDetails(cipherText);
    else navigate(-1);
  }, [cipherText]);

  const fetchMentorDetails = async (cipherText) => {
    setIsLoading(true);
    try {
      const res = await getMentorById(cipherText);
      if (res?.data?.outcome) {
        const mentorData = res.data.data?.mentorDetails || {};

        const base64Image = res.data.data?.profileImage
          ? `data:image/jpeg;base64,${res.data.data.profileImage}`
          : null;

        setMentor({
          ...mentorData,
          profileImageBase64: base64Image,
          profileImagePath: mentorData.profileImage,
          documents: mentorData.documents || [],
        });
      } else {
        toast.error(res?.data?.message || "Failed to fetch mentor details");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error fetching mentor data.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewFile = async (filePath, type = "COUNSELLING_MENTOR") => {
    if (!filePath) {
      toast.warn("No file to view.");
      return;
    }
    setIsLoading(true);
    try {
      const res = await viewCounsellingFile(type, filePath);
      const blob = new Blob([res.data], { type: res.headers["content-type"] });
      const fileURL = URL.createObjectURL(blob);
      window.open(fileURL, "_blank");
    } catch (error) {
      console.error("Error viewing file:", error);
      toast.error("Failed to open file.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAction = (action) => {
    setSelectedAction(action);
    setOpenModal(true);
  };

  const handleSubmit = async () => {
    if (!remarks.trim()) {
      toast.warn("Please enter remarks before submitting.");
      return;
    }
    setOpenModal(false);
    setIsLoading(true);
    try {
      const payload = {
        mentorId: mentor.mentorId,
        status: selectedAction.toUpperCase(),
        remarks: remarks.trim(),
      };
      const cipherText = encryptPayload(JSON.stringify(payload));

      const res = await reviewMentor(cipherText);

      if (res?.data?.outcome) {
        toast.success(res.data.message || "Mentor reviewed successfully!");
        await new Promise((resolve) => setTimeout(resolve, 800));
        setOpenModal(false);
        setTimeout(() => navigate(-1), 100);
      } else {
        toast.error(res?.data?.message || "Review failed.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong!");
    } finally {
      setTimeout(() => setIsLoading(false), 1000);
    }
  };

  if (isLoading) return <Loader />;
  if (!mentor)
    return (
      <Box className="flex justify-center items-center h-64 text-gray-500">
        Loading mentor details...
      </Box>
    );

  return (
    <>
      <div className="p-3 bg-white shadow-md rounded-lg border border-gray-200 mb-4">
        <CardHeading props={"Mentor Profile Details"} />

        <Grid container spacing={20} alignItems="flex-start">
          <Grid item xs={12} md={9}>
            <Box className="grid grid-cols-2 gap-y-4 gap-x-10 text-[15px] leading-7">
              <Typography><strong>Name:</strong> {mentor.firstName} {mentor.lastName}</Typography>
              <Typography><strong>Email:</strong> {mentor.email || "N/A"}</Typography>
              <Typography><strong>Mobile:</strong> {mentor.mobile || "N/A"}</Typography>
              <Typography><strong>Gender:</strong> {mentor.gender || "N/A"}</Typography>
              <Typography><strong>District:</strong> {mentor.districtName || "N/A"}</Typography>
              <Typography><strong>DOB:</strong> {mentor.dob || "N/A"}</Typography>
              <Typography><strong>Highest Qualifications:</strong> {mentor.qualifications || "N/A"}</Typography>
              <Typography><strong>Skills:</strong> {mentor.skills || "N/A"}</Typography>
              <Typography>
                <strong>Experience in current field:</strong>{" "}
                {mentor.yearOfExperience ? `${mentor.yearOfExperience} years` : "N/A"}
              </Typography>
              <Typography><strong>Bio:</strong> {mentor.bio || "N/A"}</Typography>
              <Typography><strong>Adhaar Number:</strong> {mentor.adhaarNumber || "N/A"}</Typography>
               <Typography  sx={{ maxWidth: "250px", wordBreak: "break-word" }}><strong>Address:</strong> {mentor.address || "N/A"}</Typography>

              <Typography>
                <strong>Status:</strong>{" "}
                <span
                  className={`font-semibold px-2 py-1 rounded ${
                    mentor.applicationStatus === "APPROVED"
                      ? "bg-green-100 text-green-700"
                      : mentor.applicationStatus === "REJECTED"
                      ? "bg-red-100 text-red-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {mentor.applicationStatus || "Pending"}
                </span>
              </Typography>
                   <Typography><strong>Adhaar Photo:</strong>
                    <Tooltip title="View Document">
                        <IconButton
                          color="primary"
                          onClick={() => handleViewFile(mentor.adhaarImage)}
                          size="small"
                        >
                          <DescriptionOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      </Typography>
              <Box className="flex flex-col space-y-2 col-span-2 mt-3">
                <Typography><strong>Documents:</strong></Typography>

                {mentor.documents && mentor.documents.length > 0 ? (
                  mentor.documents.map((doc, idx) => (
                    <Box
                      key={idx}
                      className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded border"
                    >
                      <Typography>{doc.fieldName || `Document ${idx + 1}`}</Typography>

                      <Tooltip title="View Document">
                        <IconButton
                          color="primary"
                          onClick={() => handleViewFile(doc.fieldDbPath)}
                          size="small"
                        >
                          <DescriptionOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  ))
                ) : (
                  <Typography className="text-gray-500">No documents uploaded</Typography>
                )}
              </Box>
            </Box>
          </Grid>

          <Grid item xs={12} md={3} className="flex justify-end">
            {mentor.profileImageBase64 ? (
              <Tooltip title="Click to view full image">
                <Box
                  onClick={() =>
                    handleViewFile(mentor.profileImagePath, "COUNSELLING_MENTOR")
                  }
                  sx={{
                    width: 180,
                    height: 180,
                    borderRadius: "50%",
                    overflow: "hidden",
                    border: "5px solid #1e3a8a",
                    cursor: "pointer",
                    boxShadow: 5,
                    "&:hover": { transform: "scale(1.05)" },
                    transition: "transform 0.3s ease-in-out",
                  }}
                >
                  <img
                    src={mentor.profileImageBase64}
                    alt="Profile"
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </Box>
              </Tooltip>
            ) : (
              <Box
                sx={{
                  width: 180,
                  height: 180,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "5px solid #1e3a8a",
                  background: "#f1f5f9",
                  color: "#64748b",
                  boxShadow: 3,
                }}
              >
                <ImageIcon sx={{ fontSize: 80 }} />
              </Box>
            )}
          </Grid>
        </Grid>

        <Box className="flex justify-center gap-4 mt-8 mb-4">
          {mentor.applicationStatus === "PENDING" && (
            <>
              <Button
                variant="contained"
                sx={{ backgroundColor: "#16a34a", "&:hover": { backgroundColor: "#15803d" } }}
                onClick={() => handleAction("APPROVE")}
              >
                APPROVE
              </Button>

              <Button
                variant="contained"
                sx={{ backgroundColor: "#dc2626", "&:hover": { backgroundColor: "#b91c1c" } }}
                onClick={() => handleAction("REJECT")}
              >
                REJECT
              </Button>
            </>
          )}

          <Button
            variant="outlined"
            sx={{ backgroundColor: "#ce5221ff", "&:hover": { backgroundColor: "#ce5221ff" } }}
            onClick={() => navigate(-1)}
          >
            BACK
          </Button>
        </Box>
      </div>

      <Dialog open={openModal} onClose={() => setOpenModal(false)} fullWidth maxWidth="sm">
        <DialogTitle>{selectedAction === "APPROVED" ? "Approve Mentor" : "Reject Mentor"}</DialogTitle>
        <DialogContent>
          <Typography className="mb-2 text-gray-700 text-sm">
            Please enter your remarks before confirming.
          </Typography>
          <TextField
            fullWidth
            multiline
            minRows={3}
            variant="outlined"
            placeholder="Enter remarks..."
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenModal(false)} color="secondary">
            Cancel
          </Button>
          <Button onClick={handleSubmit} variant="contained" color="primary">
            Submit
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default MentorProfile;
