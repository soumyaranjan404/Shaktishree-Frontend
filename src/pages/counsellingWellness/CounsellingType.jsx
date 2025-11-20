import { useEffect, useState } from "react";
import {
  TextField,
  Button,
  Grid,
  Typography,
  InputAdornment,
  Select,
  MenuItem,
  Pagination,
} from "@mui/material";
import { toast } from "react-toastify";
import SearchIcon from "@mui/icons-material/Search";
import { encryptPayload } from "../../crypto/encryption";
import {
  getCounsellingType,
  saveCounsellType,
  editCounsellType,
  statusCounsellType,
} from "../../services/Counselling";
import ReusableDataTable from "../../components/common/ReusableDataTable";
import ActionButtons from "../../components/common/ActionButtons";
import ReusableDialog from "../../components/common/ReusableDialog";
import CardHeading from "../../components/common/CardHeading";
import Loader from "../../components/common/Loader";
import "../../components/common/styles.css";

const CounsellingType = () => {
  const [counsellType, setCounsellType] = useState("");
  const [description, setDescription] = useState("");
  const [tableData, setTableData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [counsellTypeId, setCounsellTypeId] = useState(null);
  const [isEdit, setIsEdit] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [errors, setErrors] = useState({
    counsellType: false,
    description: false,
  });
  const [openConfirm, setOpenConfirm] = useState(false);
  const [rowToEdit, setRowToEdit] = useState(null);

  const getTableData = async () => {
    setIsLoading(true);
    try {
      const res = await getCounsellingType();
      console.log(res);
      setTableData(res?.data?.data?.data || []);
    } catch (err) {
      console.error(err);
      setTableData([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getTableData();
  }, []);

  const resetForm = () => {
    setCounsellType("");
    setDescription("");
    setCounsellTypeId(null);
    setIsEdit(false);
    setErrors({ counsellType: false, description: false });
  };

  const handleEdit = async () => {
    if (!rowToEdit) return;
    setIsLoading(true);
    setOpenConfirm(false);
    try {
      const payload = encryptPayload(rowToEdit.counsellTypeId);
      const res = await editCounsellType(payload);
console.log(res.data.data);
      const counsellingData = res.data.data;

      if (counsellingData) {
        setCounsellType(counsellingData.counsellTypeName);
        setDescription(counsellingData.description);
        setCounsellTypeId(counsellingData.counsellTypeId);
        setIsEdit(true);
      } else {
        toast.error("No counselling data found");
      }

      setTimeout(() => {
        const inputField = document.querySelector('input[name="counsellType"]');
        if (inputField) {
          inputField.scrollIntoView({ behavior: "smooth", block: "center" });
          inputField.focus();
        }
      }, 200);
    } catch {
      toast.error("Failed to fetch counselling type details");
    } finally {
      setOpenConfirm(false);
      setRowToEdit(null);
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedType = counsellType.trim();
    const trimmedDesc = description.trim();

    if (!trimmedType) {
      setErrors({ counsellType: true, description: false });
      return toast.error("Please enter Counselling Type");
    }
    if (!trimmedDesc) {
      setErrors({ counsellType: false, description: true });
      return toast.error("Please enter Counselling Description");
    }
    if (trimmedType.length > 50)
      return toast.error("Counselling Type cannot exceed 50 characters");
    if (trimmedDesc.length > 250)
      return toast.error("Counselling Description cannot exceed 250 characters");

    setIsLoading(true);
    try {
      const payload = encryptPayload({
        ...(isEdit && { counsellTypeId }),
        counsellTitle: trimmedType,
        description: trimmedDesc,
      });

      const res = await saveCounsellType(payload);

      if (res.data?.outcome) {
        toast.success(
          isEdit
            ? "Counselling Type updated successfully"
            : "Counselling Type added successfully"
        );
        await getTableData();
        resetForm();
      } else {
        toast.error("Failed to save Counselling Type");
      }
    } catch (error) {
      toast.error("Error saving Counselling Type");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleStatus = async (status,counsellTypeId) => {
    setIsLoading(true);
    try {
      const payload = encryptPayload({counsellTypeId:counsellTypeId,
        status:status}
      );
      const res = await statusCounsellType(payload);

      if (res.data?.outcome) {
        toast.success(res.data?.message || "Status updated successfully");
        await getTableData();
      }
    } catch {
      toast.error("Failed to update status");
    } finally {
      setIsLoading(false);
    }
  };

  const filteredData = (tableData || []).filter(
    (row) =>
      row?.counsellTypeName
        ?.toLowerCase()
        .includes(searchText.toLowerCase()) ||
      row?.description?.toLowerCase().includes(searchText.toLowerCase())
  );

  const paginatedData = filteredData.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  const columns = [
    {
      name: "Sl.No.",
      selector: (row, index) => (page - 1) * rowsPerPage + index + 1,
      width: "90px",
      center: true,
    },
    { name: "Counselling Type", selector: (row) => row.counsellTypeName },
    {
      name: "Description",
      selector: (row) => row.description,
      grow: 2,
      cell: (row) => (
        <div style={{ whiteSpace: "normal", wordBreak: "break-word" }}>
          {row.description}
        </div>
      ),
    },
    {
      name: "Action",
      cell: (row) => (
        <ActionButtons
          row={row}
          onEdit={() => {
            setRowToEdit(row);
            setOpenConfirm(true);
          }}
          onToggleStatus={() => toggleStatus(row.isActive, row.counsellTypeId)}
          editDisabled={!row.isActive}
          scrollToForm={true}
        />
      ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
      width: "150px",
      center: true,
    },
  ];

  return (
    <>
      {isLoading && <Loader />}

      <div className="p-3 bg-white shadow-md rounded-lg border border-gray-200 mb-4">
        <CardHeading
          props={isEdit ? "Update Counselling Type" : "Add Counselling Type"}
        />

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3} alignItems="center" mb={3} mt={3}>
            <Grid item xs={12} md={4}>
              <TextField
                label={
                  <>
                    Counselling Type <span style={{ color: "red" }}>*</span>
                  </>
                }
                value={counsellType}
                name="counsellType"
                onChange={(e) => {
                  setCounsellType(e.target.value);
                  setErrors((prev) => ({
                    ...prev,
                    counsellType: e.target.value.trim() === "",
                  }));
                }}
                sx={{ width: "250px" }}
                size="small"
                inputProps={{ maxLength: 50 }}
                error={errors.counsellType}
                autoComplete="off"
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                label={
                  <>
                    Description <span style={{ color: "red" }}>*</span>
                  </>
                }
                value={description}
                name="description"
                onChange={(e) => {
                  setDescription(e.target.value);
                  setErrors((prev) => ({
                    ...prev,
                    description: e.target.value.trim() === "",
                  }));
                }}
                sx={{ width: "400px" }}
                size="small"
                inputProps={{ maxLength: 250 }}
                error={errors.description}
                autoComplete="off"
              />
            </Grid>

            <Grid item xs={12} md={4} style={{ display: "flex", gap: 8 }}>
              <Button type="submit" variant="contained" color="success">
                {isEdit ? "Update" : "Save"}
              </Button>
              <Button
                type="button"
                variant="contained"
                color="error"
                onClick={resetForm}
              >
                Cancel
              </Button>
            </Grid>
          </Grid>
        </form>
      </div>

      <div className="p-3 bg-white shadow-md rounded-lg border border-gray-200 mb-4">
        <CardHeading props="Counselling Type List" />

        <div
          style={{ display: "flex", justifyContent: "end", marginBottom: 16 }}
        >
          <TextField
            size="small"
            placeholder="Search..."
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setPage(1);
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
              },
            }}
          />
        </div>

        <ReusableDataTable
          data={paginatedData}
          columns={columns}
          page={page}
          rowsPerPage={rowsPerPage}
        />

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 16,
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
            >
              <MenuItem value={10}>10</MenuItem>
              <MenuItem value={20}>20</MenuItem>
              <MenuItem value={30}>30</MenuItem>
              <MenuItem value={50}>50</MenuItem>
            </Select>
          </div>
          <Pagination
            count={Math.ceil(filteredData.length / rowsPerPage)}
            page={page}
            onChange={(e, value) => setPage(value)}
            variant="outlined"
            color="primary"
          />
        </div>
      </div>

      <ReusableDialog
        open={openConfirm}
        title="Confirm Edit"
        description="Are you sure you want to update this counselling type?"
        onClose={() => setOpenConfirm(false)}
        onConfirm={handleEdit}
        disableBackdropClick={true}
      />
    </>
  );
};

export default CounsellingType;
