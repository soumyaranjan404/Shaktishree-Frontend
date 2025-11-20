import { useEffect, useState } from "react";
import {
  TextField,
  InputAdornment,
  Tabs,
  Tab,
  Box,
  Chip,
  Paper,
} from "@mui/material";
import { IconButton, Tooltip } from "@mui/material";
import { useNavigate } from "react-router-dom";
import PersonIcon from "@mui/icons-material/Person";
import SearchIcon from "@mui/icons-material/Search";
import { toast } from "react-toastify";
import { getGrievanceList, viewdetailsprofileget } from "../../services/grievanceServices";
import Loader from "../../components/common/Loader";
import ReusableDataTable from "../../components/common/ReusableDataTable";
import CardHeading from "../../components/common/CardHeading";
import { viewDocumentAdd } from "../../services/LearningTypeService";
import { encryptPayload } from '../../crypto/encryption';

const GrievanceList = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [grievanceList, setGrievanceList] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [activeTab, setActiveTab] = useState(0);

  const getData = async () => {
    try {
      setLoading(true);
      const res = await getGrievanceList();
      setGrievanceList(res?.data?.data?.grievanceList || []);
    } catch (error) {
      console.error("Error fetching grievance list:", error);
      toast.error("Failed to load grievance list");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getData();
  }, []);

    const handleViewDetails = async (row) => {
      try {
        setLoading(true);
        const payload = row;
        const encryptedPayload = encryptPayload(payload);
        const response = await viewdetailsprofileget(encryptedPayload);
        console.log(response.data);
         if (response.data && response.data.outcome) {
          navigate("/grv/grievance-details-page", {
            state: { grievanceList: response.data.data },
          });
        } else {
          toast.error("Failed to fetch incident details");
         }
      } catch (err) {
        console.error("Error fetching incident details:", err);
        toast.error("Failed to fetch incident details");
      } finally {
        setLoading(false);
      }
    };

  const handleViewIdentity = async (pdfPath) => {
    try {
      if (!pdfPath) {
        toast.error("No PDF available to view.");
        return;
      }

      const res = await viewDocumentAdd(null, {
        params: {
          moduleName: "IdentityCard",
          filePath: pdfPath,
        },
        responseType: "blob",
      });

       const extension = filePath.split(".").pop().toLowerCase();
        let mimeType = "application/octet-stream";

        switch (extension) {
          case "pdf":
            mimeType = "application/pdf";
            break;
          case "jpg":
          case "jpeg":
            mimeType = "image/jpeg";
            break;
          case "png":
            mimeType = "image/png";
            break;
          case "gif":
            mimeType = "image/gif";
            break;
          default:
            mimeType = "application/octet-stream";
        }

      const blob = new Blob([res.data], { type: mimeType });
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (error) {
      console.error("Error viewing PDF:", error);
      toast.error("Failed to open PDF.");
    }
  };

  const getStatusChip = (status) => {
    const statusConfig = {
      PENDING: { color: "warning", label: "Pending" },
      RESOLVE: { color: "success", label: "Resolve" },
      REJECT: { color: "error", label: "Reject" },
    };
    const config =
      statusConfig[status?.toUpperCase()] || { color: "default", label: status };
    return (
      <Chip
        label={config.label}
        color={config.color}
        size="small"
        variant="filled"
      />
    );
  };

  const columns = [
    {
      name: "Sl. No.",
      selector: (row, index) => (page - 1) * rowsPerPage + index + 1,
      width: "80px",
      center: true,
    },
    { name: "College Name", cell: (row) => row.collegeName || "-", sortable: true, width: "150px", },
    { name: "Registered User", cell: (row) => row.registrationUserName || "-", sortable: true, width: "150px", },
    { name: "Category", cell: (row) => row.errorCategoryType || "-", sortable: true },
    { name: "Sub Category", cell: (row) => row.categoryDescType || "-", sortable: true },
    { name: "Complainant Name", cell: (row) => row.complainantName || "-", sortable: true },
    { name: "Address", cell: (row) => row.complainantAddress || "-", sortable: true, wrap: true },
    { name: "Contact No.", cell: (row) => row.contactNo || "-", sortable: true },
    { name: "Issue Date", cell: (row) => row.issueDate || "-", sortable: true },
    {
      name: "Status",
      cell: (row) => getStatusChip(row.status),
      sortable: true,
      center: true,
    },
    {
      name: "Identity Card",
      cell: (row) =>
        row.identityCardPath ? (
          <button
            onClick={() => handleViewIdentity(row.identityCardPath)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#007bff",
            }}
            title="View Identity Card"
          >
            <i className="fa fa-eye"></i>
          </button>
        ) : (
          <span style={{ color: "#aaa" }}>No File</span>
        ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
    },
    {
          name: "Actions",
          cell: (row) => (
            <Tooltip title="View Details">
              <IconButton
                onClick={() => handleViewDetails(row.grvId)}
                color="primary"
                size="small"
                sx={{
                  backgroundColor: "#e3f2fd",
                  borderRadius: "8px",
                  "&:hover": {
                    backgroundColor: "#bbdefb",
                    transform: "scale(1.1)",
                    transition: "0.2s ease-in-out",
                  },
                }}
              >
               <PersonIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          ),
          ignoreRowClick: true,
          allowOverflow: true,
          center: true
        }
  ];

  const getFilteredData = () => {
    const search = searchText.toLowerCase();
    const filtered = grievanceList.filter((row) => {
      const combined =
        (row?.collegeName || "") +
        (row?.registrationUserName || "") +
        (row?.errorCategoryType || "") +
        (row?.categoryDescType || "") +
        (row?.complainantName || "") +
        (row?.complainantAddress || "") +
        (row?.contactNo || "") +
        (row?.issueDate || "");
      return combined.toLowerCase().includes(search);
    });

    switch (activeTab) {
      case 0:
        return filtered.filter((item) => item.status?.toUpperCase() === "PENDING");
      case 1:
        return filtered.filter((item) => item.status?.toUpperCase() === "RESOLVE");
      case 2:
        return filtered.filter((item) => item.status?.toUpperCase() === "REJECT");
      default:
        return [];
    }
  };

  const { pendingCount, approvedCount, revertedCount } = {
    pendingCount: grievanceList.filter((i) => i.status?.toUpperCase() === "PENDING").length,
    approvedCount: grievanceList.filter((i) => i.status?.toUpperCase() === "RESOLVE").length,
    revertedCount: grievanceList.filter((i) => i.status?.toUpperCase() === "REJECT").length,
  };

  const tableCustomStyles = {
    headCells: {
      style: {
        backgroundColor: "#f5f5f5",
        fontWeight: "bold",
        fontSize: "14px",
        color: "#333",
      },
    },
    rows: {
      style: {
        fontSize: "14px",
        "&:hover": {
          backgroundColor: "#f8f9fa",
        },
      },
    },
  };

  return (
    <>
      <Loader loading={loading} />
      <div className="p-3 bg-white shadow-md rounded-lg border border-gray-200">
        <CardHeading props={"Grievance List"} />

        {/* ✅ Tabs Section */}
        <Paper elevation={0} sx={{ borderBottom: 1, borderColor: "divider", mb: 3, backgroundColor: "transparent" }}>
          <Tabs
            value={activeTab}
            onChange={(e, newValue) => setActiveTab(newValue)}
            aria-label="incident report tabs"
            sx={{
              "& .MuiTab-root": {
                textTransform: "none",
                fontWeight: 500,
                fontSize: "14px",
                minWidth: 120,
                color: "text.secondary",
                "&.Mui-selected": { color: "primary.main", fontWeight: 600 },
              },
              "& .MuiTabs-indicator": { backgroundColor: "primary.main", height: 3 },
            }}
          >
            <Tab label={<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>Pending<Chip label={pendingCount} size="small" color="warning" /></Box>} />
            <Tab label={<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>Resolve<Chip label={approvedCount} size="small" color="success" /></Box>} />
            <Tab label={<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>Reject<Chip label={revertedCount} size="small" color="error" /></Box>} />
          </Tabs>
        </Paper>

        {/* ✅ Search Field */}
        <div style={{ display: "flex", justifyContent: "end", marginBottom: 16 }}>
          <TextField
            size="small"
            placeholder="Search..."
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

        {/* ✅ Single Table */}
        <Box sx={{ borderRadius: 1, border: "1px solid", borderColor: "divider", overflow: "hidden" }}>
          <ReusableDataTable
            columns={columns}
            data={getFilteredData()}
            pagination
            highlightOnHover
            striped
            responsive
            customStyles={tableCustomStyles}
            noDataComponent={
              <Box sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                No grievances found for this status.
              </Box>
            }
          />
        </Box>
      </div>
    </>
  );
};

export default GrievanceList;
