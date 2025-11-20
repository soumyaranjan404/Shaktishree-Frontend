import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Tabs,
  Tab,
  Modal,
  Typography,
  TextField,
  Paper,
  CircularProgress,
} from "@mui/material";
import { styled } from "@mui/material/styles";

import ReusableDataTable from "../../components/common/ReusableDataTable";
import CardHeading from "../../components/common/CardHeading";
import { encryptPayload } from "../../crypto/encryption";
import { toast } from "react-toastify";
import Loader from "../../components/common/Loader";

import {
  getMentorBookingList,
  updateSessionStatus,
} from "../../services/Counselling";

const StyledTabs = styled(Tabs)(({ theme }) => ({
  background: "#f5f5f5",
  borderRadius: "8px",
  padding: "6px",
  minHeight: "45px",
  ".MuiTabs-indicator": { display: "none" },
}));

const StyledTab = styled(Tab)(({ theme }) => ({
  textTransform: "none",
  fontWeight: 600,
  borderRadius: "6px",
  minHeight: "35px",
  padding: "6px 16px",
  marginRight: "6px",
  background: "#eaeaea",
  transition: "0.3s",
  "&.Mui-selected": {
    background: "#1976d2",
    color: "#fff",
    boxShadow: "0px 2px 6px rgba(0,0,0,0.2)",
  },
}));

const MentorSessionDashboard = () => {
  const [activeTab, setActiveTab] = useState(0);

  const [todayList, setTodayList] = useState([]);
  const [upcomingList, setUpcomingList] = useState([]);
  const [completedList, setCompletedList] = useState([]);

  const [isLoading, setIsLoading] = useState(false); 
  const [modalBusy, setModalBusy] = useState(false); 

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [remarks, setRemarks] = useState("");

  const [openCompleteModal, setOpenCompleteModal] = useState(false);
  const [openCancelModal, setOpenCancelModal] = useState(false);

  useEffect(() => {
    loadFirstTime();
  }, []);

  const loadFirstTime = async () => {
    setIsLoading(true);
    await fetchBookingList();

    await new Promise((resolve) => setTimeout(resolve, 400));

    setIsLoading(false);
  };

  const fetchBookingList = async () => {
    return new Promise(async (resolve) => {
      try {
        const res = await getMentorBookingList();

        if (res?.data?.outcome) {
          setTodayList(res.data.data.today || []);
          setUpcomingList(res.data.data.upcoming || []);
          setCompletedList(res.data.data.completed || []);
        }
      } catch (err) {
        toast.error("Unable to load bookings");
      } finally {
        resolve(true);
      }
    });
  };

  const onComplete = (row) => {
    setSelectedBooking(row);
    setRemarks("");
    setOpenCompleteModal(true);
  };

  const onCancel = (row) => {
    setSelectedBooking(row);
    setRemarks("");
    setOpenCancelModal(true);
  };

  const submitStatus = async (actionType) => {
    if (!remarks && actionType === "COMPLETED") {
      toast.error("Remarks are required");
      return;
    }

    try {
      setModalBusy(true);

      const cipher = encryptPayload(
        JSON.stringify({
          bookingId: selectedBooking.bookingId,
          action: actionType,
          remarks,
        })
      );

      const res = await updateSessionStatus(cipher);

      if (res?.data?.outcome) {
        toast.success(res.data.message);
      } else {
        toast.error(res.data.message);
      }

      setOpenCompleteModal(false);
      setOpenCancelModal(false);
      setModalBusy(false);

      setIsLoading(true);
      await fetchBookingList();
      await new Promise((resolve) => setTimeout(resolve, 400));
      setIsLoading(false);
    } catch (err) {
      setModalBusy(false);
      setIsLoading(false);
      toast.error("Failed to update");
    }
  };

  const todayColumns = [
    { name: "Sl No", selector: (_, i) => i + 1, width: "80px" },
    { name: "Student", selector: (row) => row.studentName },
    { name: "Gender", selector: (row) => row.gender, width: "120px" },
    { name: "Date", selector: (row) => row.bookingDate, width: "150px" },
    { name: "Start Time", selector: (row) => row.startTime, width: "120px" },
    { name: "End Time", selector: (row) => row.endTime, width: "120px" },
    { name: "Status", selector: (row) => row.status, width: "130px" },

    {
      name: "Actions",
      width: "350px",
      cell: (row) => (
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            size="small"
            variant="contained"
            color="primary"
            onClick={() => window.open(row.meetingLink, "_blank")}
          >
            Join
          </Button>

          <Button
            size="small"
            variant="contained"
            color="success"
            onClick={() => onComplete(row)}
          >
            Complete
          </Button>

          <Button
            size="small"
            variant="contained"
            color="error"
            onClick={() => onCancel(row)}
          >
            Cancel
          </Button>
        </Box>
      ),
    },
  ];

  const commonColumns = [
    { name: "Sl No", selector: (_, i) => i + 1, width: "80px" },
    { name: "Student", selector: (row) => row.studentName },
    { name: "Gender", selector: (row) => row.gender, width: "120px" },
    { name: "Date", selector: (row) => row.bookingDate, width: "150px" },
    { name: "Start Time", selector: (row) => row.startTime, width: "120px" },
    { name: "End Time", selector: (row) => row.endTime, width: "120px" },
    { name: "Status", selector: (row) => row.status, width: "130px" },
  ];

  const modalStyle = {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: 450,
    bgcolor: "white",
    p: 3,
    borderRadius: 2,
  };

  return (
    <div className="p-3 bg-white shadow-md rounded-lg border border-gray-200 mb-4">
      {isLoading && <Loader />}

      <CardHeading props={"Mentor Session Dashboard"} />

      <Paper sx={{ p: 2, borderRadius: 2, border: "1px solid #e0e0e0" }}>
        <StyledTabs value={activeTab} onChange={(e, val) => setActiveTab(val)}>
          <StyledTab label={`Today (${todayList.length})`} />
          <StyledTab label={`Upcoming (${upcomingList.length})`} />
          <StyledTab label={`Completed (${completedList.length})`} />
        </StyledTabs>

        <Box mt={2}>
          {activeTab === 0 && (
            <ReusableDataTable data={todayList} columns={todayColumns} />
          )}
          {activeTab === 1 && (
            <ReusableDataTable
              data={upcomingList}
              columns={commonColumns}
            />
          )}
          {activeTab === 2 && (
            <ReusableDataTable
              data={completedList}
              columns={commonColumns}
            />
          )}
        </Box>
      </Paper>

      <Modal
        open={openCompleteModal}
        onClose={() => !modalBusy && setOpenCompleteModal(false)}
      >
        <Box sx={modalStyle}>
          {modalBusy && (
            <Box sx={{ textAlign: "center", mb: 1 }}>
              <CircularProgress size={28} />
            </Box>
          )}

          <Typography variant="h6">Complete Session</Typography>

          <TextField
            label="Remarks"
            multiline
            rows={3}
            fullWidth
            disabled={modalBusy}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            sx={{ mt: 2 }}
          />

          <Box
            mt={2}
            sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}
          >
            <Button disabled={modalBusy} onClick={() => setOpenCompleteModal(false)}>
              Cancel
            </Button>
            <Button
              disabled={modalBusy}
              variant="contained"
              color="success"
              onClick={() => submitStatus("COMPLETED")}
            >
              Submit
            </Button>
          </Box>
        </Box>
      </Modal>

      <Modal
        open={openCancelModal}
        onClose={() => !modalBusy && setOpenCancelModal(false)}
      >
        <Box sx={modalStyle}>
          {modalBusy && (
            <Box sx={{ textAlign: "center", mb: 1 }}>
              <CircularProgress size={28} />
            </Box>
          )}

          <Typography variant="h6">Cancel Session</Typography>

          <TextField
            label="Remarks (optional)"
            multiline
            rows={3}
            fullWidth
            disabled={modalBusy}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            sx={{ mt: 2 }}
          />

          <Box
            mt={2}
            sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}
          >
            <Button disabled={modalBusy} onClick={() => setOpenCancelModal(false)}>
              Close
            </Button>
            <Button
              disabled={modalBusy}
              variant="contained"
              color="error"
              onClick={() => submitStatus("CANCELLED")}
            >
              Submit
            </Button>
          </Box>
        </Box>
      </Modal>
    </div>
  );
};

export default MentorSessionDashboard;
