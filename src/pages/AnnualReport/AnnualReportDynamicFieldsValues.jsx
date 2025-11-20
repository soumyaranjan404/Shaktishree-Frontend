import { useEffect, useState } from "react";
import {
  TextField,
  Pagination,
  Typography,
  InputAdornment,
  Button,
} from "@mui/material";
import { FaEye } from "react-icons/fa";
import SearchIcon from "@mui/icons-material/Search";
import CardHeading from "../../components/common/CardHeading";
import ReusableDataTable from "../../components/common/ReusableDataTable";
import Loader from "../../components/common/Loader";
import { getDynamicFieldsValueData } from "../../services/AnnualReportAll";
import { viewDocumentAdd } from "../../services/LearningTypeService";
import { toast } from "react-toastify";

const AnnualReportDynamicFieldsValues = () => {
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage] = useState(10);
  const [selectedCollege, setSelectedCollege] = useState(null);

  const getTableData = async () => {
    try {
      setLoading(true);
      const res = await getDynamicFieldsValueData();
      const data = res?.data?.data || [];
      setTableData(data);
    } catch (err) {
      console.error("Error fetching Field Value:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getTableData();
  }, []);

  const handleDownloadResource = async (filePath) => {
    try {
      if (!filePath) {
        toast.error("No file available to view.");
        return;
      }

      const res = await viewDocumentAdd(null, {
        params: {
          moduleName: "DynamicFieldValues",
          filePath: filePath,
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

      if (mimeType.startsWith("image/")) {
        const imgWindow = window.open("", "_blank");
        imgWindow.document.write(
          `<img src="${url}" style="max-width:100%; height:auto; display:block; margin:auto;" />`
        );
      } else {
        window.open(url, "_blank");
      }

      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (error) {
      console.error("Error viewing file:", error);
      toast.error("Failed to open file.");
    }
  };

  // ====== 1) Build unique college list for first table ======
  const uniqueColleges = Array.from(
    new Map(
      (tableData || []).map((row) => [row.collegeName, row])
    ).values()
  );

  const filteredColleges = (uniqueColleges || []).filter((row) => {
    const college = (row?.collegeName || "").toLowerCase();
    const search = searchText.toLowerCase();
    return college.includes(search);
  });

  const paginatedColleges = filteredColleges.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  // ====== 2) Data for details table when a college is selected ======
  const detailData = (tableData || []).filter(
    (row) => row.collegeName === selectedCollege
  );

  // ====== Columns for first table (College + View only) ======
  const collegeColumns = [
    {
      name: "Sl. No.",
      selector: (row, index) => (page - 1) * rowsPerPage + index + 1,
      width: "80px",
      center: true,
    },
    {
      name: "College Name",
      selector: (row) => row.collegeName || "-",
      sortable: true,
      wrap: true,
    },
    {
      name: "Action",
      cell: (row) => (
        <Button
          variant="contained"
          color="primary"
          sx={{ minWidth: 36, padding: "6px" }}
          size="small"
          title="View Details"
          onClick={() => setSelectedCollege(row.collegeName)}
        >
          <FaEye size={12} />
        </Button>
      ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
      width: "100px",
      center: true,
    },
  ];

  // ====== Columns for details table (your original structure) ======
  const detailColumns = [
    {
      name: "Sl. No.",
      selector: (row, index) => index + 1,
      width: "80px",
      center: true,
    },
    {
      name: "Field Name",
      selector: (row) => row.fieldName || "-",
      sortable: true,
      wrap: true,
    },
    {
      name: "Field Type",
      selector: (row) =>
        row.fieldsType === "FILE"
          ? "File"
          : row.fieldsType === "TEXT"
          ? "Text"
          : row.fieldsType || "-",
      sortable: true,
    },
    {
      name: "Field Value",
      cell: (row) =>
        row.fieldsType === "FILE" ? (
          row.fieldValues ? (
            <Button
              variant="contained"
              color="primary"
              sx={{ minWidth: 36, padding: "6px" }}
              size="small"
              title="View Document"
              onClick={() => handleDownloadResource(row.fieldValues)}
            >
              <FaEye size={12} />
            </Button>
          ) : (
            <Typography variant="body2" color="textSecondary">
              No document
            </Typography>
          )
        ) : (
          row.fieldValues || "-"
        ),
      sortable: false,
      wrap: true,
    },
    {
      name: "Status",
      selector: (row) => (row.isActive ? "Active" : "Inactive"),
      sortable: true,
      center: true,
    },
  ];

  if (loading && tableData.length === 0) {
    return <Loader loading={true} />;
  }

  return (
    <>
      <Loader loading={loading} />

      <div className="p-3 bg-white shadow-md rounded-lg border border-gray-200 mb-4">
        {/* Header + Search */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-3">
          <CardHeading props={"Annual Campus Safety Report - Colleges"} />
          <TextField
            size="small"
            variant="outlined"
            placeholder="Search by college name"
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setPage(1);
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
        </div>

        {/* Info */}
        <Typography sx={{ fontSize: "12px", color: "#777", mb: 1 }}>
          Showing {paginatedColleges.length} of {filteredColleges.length}{" "}
          colleges
        </Typography>

        {/* Colleges Table */}
        <ReusableDataTable
          data={paginatedColleges}
          columns={collegeColumns}
          keyField="collegeName"
        />

        {/* Pagination for colleges */}
        {filteredColleges.length > rowsPerPage && (
          <div className="flex justify-end mt-3">
            <Pagination
              count={Math.ceil(filteredColleges.length / rowsPerPage)}
              page={page}
              onChange={(e, value) => setPage(value)}
              color="primary"
              size="small"
            />
          </div>
        )}
      </div>

      {/* ======= Details section ======= */}
      {selectedCollege && (
        <div className="p-3 bg-white shadow-md rounded-lg border border-gray-200 mb-4">
          <div className="flex items-center justify-between mb-2">
            <CardHeading
              props={`Details for: ${selectedCollege}`}
            />
            <Button
              variant="contained"
              size="small"
              onClick={() => setSelectedCollege(null)}
            >
              Close
            </Button>
          </div>

          <Typography sx={{ fontSize: "12px", color: "#777", mb: 1 }}>
            Total records: {detailData.length}
          </Typography>

          <ReusableDataTable
            data={detailData}
            columns={detailColumns}
            keyField="dynamicFieldValueId"
          />
        </div>
      )}
    </>
  );
};

export default AnnualReportDynamicFieldsValues;
