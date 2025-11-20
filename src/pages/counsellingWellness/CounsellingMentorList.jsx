import React, { useEffect, useState, useTransition } from "react";
import {
  Box,
  TextField,
  InputAdornment,
  Button,
  Typography,
  MenuItem,
  Select,
  Pagination,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { FaUserCircle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { encryptPayload } from "../../crypto/encryption";
import { getMentorFormList } from "../../services/Counselling";
import Loader from "../../components/common/Loader";
import CardHeading from "../../components/common/CardHeading";
import ReusableDataTable from "../../components/common/ReusableDataTable";

const CounsellingMentorListHybrid = () => {
  const [tabValue, setTabValue] = useState("PENDING");
  const [mentorList, setMentorList] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isPending, startTransition] = useTransition();
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const isBusy = isLoading || isPending;

  const tabs = [
    { value: "PENDING", label: "Pending", color: "#f59e0b" },
    { value: "APPROVE", label: "Approved", color: "#16a34a" },
    { value: "REJECT", label: "Rejected", color: "#dc2626" },
  ];

  useEffect(() => {
    startTransition(() => {
      fetchMentorList();
    });
  }, []);

  const fetchMentorList = async () => {
    setIsLoading(true);
    try {
      const res = await getMentorFormList();
      if (res?.data?.outcome) {
        setMentorList(res.data.data || []);
      } else {
        setMentorList([]);
        toast.warn(res?.data?.message || "No mentors found.");
      }
      setPage(1);
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch mentor list.");
    } finally {
      setIsLoading(false);
    }
  };

  const filteredByStatus = mentorList.filter((m) => {
    const status = (m.applicationStatus || "PENDING").toUpperCase();
    return status === tabValue.toUpperCase();
  });

  const filteredData = filteredByStatus.filter(
    (m) =>
      (m.firstName || "")
        .toLowerCase()
        .includes(searchText.toLowerCase()) ||
      (m.lastName || "").toLowerCase().includes(searchText.toLowerCase()) ||
      (m.email || "").toLowerCase().includes(searchText.toLowerCase()) ||
      (m.mobile || "").toLowerCase().includes(searchText.toLowerCase())
  );

  const paginatedData = filteredData.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );
  const totalPages = Math.ceil(filteredData.length / rowsPerPage);

  const columns = [
    {
      name: "Sl. No.",
      selector: (row, index) => (page - 1) * rowsPerPage + index + 1,
      width: "80px",
      center: true,
    },
    {
      name: "Mentor Name",
      selector: (row) => `${row.firstName || ""} ${row.lastName || ""}`,
      sortable: true,
      width: "200px",
    },
    {
      name: "Email",
      selector: (row) => row.email || "-",
      sortable: true,
      width: "200px",
    },
    {
      name: "Mobile",
      selector: (row) => row.mobile || "-",
      width: "180px",
    },
    {
      name: "Experience",
      selector: (row) =>
        row.yearOfExperience ? `${row.yearOfExperience} years` : "N/A",
      width: "180px",
    },
    {
      name: "Action",
      cell: (row) => (
        <FaUserCircle
          size={22}
          color="#1e40af"
          className="cursor-pointer"
          onClick={() => {
            const payload = { mentorId: row.mentorId };
            const cipherText = encryptPayload(JSON.stringify(payload));
            navigate("/counselling/mentor-profile", { state: { cipherText }, });
          }}
        />
      ),
      ignoreRowClick: true,
     // allowOverflow: true,
      //button: true,
      center: true,
      // width: "px",
    }
  ];

 const getCount = (status) =>
  mentorList.filter(
    (m) => (m.applicationStatus || "").toUpperCase() === status.toUpperCase()
  ).length;


  return (
    <>
      {isBusy && <Loader />}

      <div className="p-3 bg-white shadow-md rounded-lg border border-gray-200 mb-4">
        <CardHeading props={"Counselling Mentor Review"} />

        <Box className="flex flex-wrap justify-center md:justify-start gap-3 mb-4">
          {tabs.map((tab) => {
            const count = getCount(tab.value);
            return (
              <Button
                key={tab.value}
                variant={tabValue === tab.value ? "contained" : "outlined"}
                onClick={() => {
                  setTabValue(tab.value);
                  setPage(1);
                }}
                sx={{
                  borderRadius: "20px",
                  px: 3,
                  py: 1,
                  fontWeight: 600,
                  textTransform: "capitalize",
                  color: tabValue === tab.value ? "#fff" : tab.color,
                  backgroundColor:
                    tabValue === tab.value ? tab.color : "transparent",
                  borderColor: tab.color,
                  minWidth: 150,
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span>{tab.label}</span>
                <Box
                  sx={{
                    ml: 1,
                    px: 1.2,
                    py: 0.1,
                    borderRadius: "50%",
                    backgroundColor:
                      tabValue === tab.value ? "#fff" : tab.color + "20",
                    color: tabValue === tab.value ? tab.color : "#000",
                    fontWeight: 700,
                    fontSize: "13px",
                    minWidth: "26px",
                    textAlign: "center",
                  }}
                >
                  {count}
                </Box>
              </Button>
            );
          })}
        </Box>

        <div
          style={{ display: "flex", justifyContent: "end", marginBottom: 16 }}
        >
          <TextField
            size="small"
            placeholder="Search by name, email or mobile..."
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setPage(1);
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            }}
          />
        </div>

        {filteredData.length > 0 ? (
          <>
            <Box
              sx={{
                border: "1px solid #fab7e0ff",
                borderRadius: "10px",
                overflow: "hidden",
              }}
            >
              <ReusableDataTable data={paginatedData} columns={columns} />
            </Box>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 16,
                flexWrap: "wrap",
                gap: 12,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Typography
                  sx={{ fontWeight: 600, fontSize: "14px", color: "#333" }}
                >
                  Rows per page:
                </Typography>
                <Select
                  size="small"
                  value={rowsPerPage}
                  onChange={(e) => {
                    setRowsPerPage(Number(e.target.value));
                    setPage(1);
                  }}
                  sx={{
                    width: 60,
                    height: 35,
                    borderRadius: "8px",
                    backgroundColor: "#f9f9f9",
                    "& .MuiSelect-select": {
                      padding: "6px 12px",
                    },
                    "& fieldset": {
                      borderColor: "#1976d2",
                    },
                    "&:hover fieldset": {
                      borderColor: "#115293",
                    },
                  }}
                >
                  <MenuItem value={10}>10</MenuItem>
                  <MenuItem value={20}>20</MenuItem>
                  <MenuItem value={30}>30</MenuItem>
                  <MenuItem value={50}>50</MenuItem>
                </Select>
              </div>

              <Pagination
                count={totalPages}
                page={page}
                onChange={(e, val) => setPage(val)}
                variant="outlined"
                color="primary"
                size="medium"
              />
            </div>
          </>
        ) : (
          <Typography
            variant="body1"
            sx={{
              textAlign: "center",
              color: "gray",
              fontStyle: "italic",
              py: 5,
              fontSize: "16px",
            }}
          >
            No mentors found for {tabValue.toLowerCase()} status.
          </Typography>
        )}
      </div>
    </>
  );
};

export default CounsellingMentorListHybrid;
