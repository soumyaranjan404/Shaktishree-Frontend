import { useEffect, useState } from "react";
import {
  Box,
  Grid,
  Button,
  TextField,
  MenuItem,
  Typography,
  Select,
  Pagination,
  InputAdornment
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { toast } from "react-toastify";
import { getSkillList,
         saveSkill,
         editSkillList,
         toggleSkill
              } from "../../services/Counselling";
import ReusableDataTable from "../../components/common/ReusableDataTable";
import CardHeading from "../../components/common/CardHeading";
import Loader from "../../components/common/Loader";
import { encryptPayload } from "../../crypto/encryption";
import ActionButtons from "../../components/common/ActionButtons";
import ReusableDialog from "../../components/common/ReusableDialog";
const CounsellingSkill = () => {
  const [counsellingTypes, setCounsellingTypes] = useState([]);
  const [skills, setSkills] = useState([]);

  const [selectedType, setSelectedType] = useState("");
  const [skillName, setSkillName] = useState("");
  const [description, setDescription] = useState("");
 const [skillId, setSkillId] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchText, setSearchText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [rowToEdit, setRowToEdit] = useState(null);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const res = await getSkillList();
      const dataVal = res?.data?.data;
      const typeList = dataVal?.counselTypeList || [];
      const skillList = dataVal?.skillList || [];
      setCounsellingTypes(typeList);
      setSkills(skillList);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedType) return toast.error("Please select Counselling Type");
    if (!skillName.trim()) return toast.error("Please enter Skill Name");
    if (!description.trim()) return toast.error("Please enter Description");

    try {
      setIsLoading(true);
      const payload = {
        counsellTypeId: selectedType,
        skillName:skillName,
        skillDescription:description
      };

     const encData= encryptPayload(payload);
      const res = await saveSkill(encData);
      if (res.data?.outcome) {
        toast.success("Skill saved successfully");
        setSkillName("");
        setDescription("");
        fetchData(); // reload table
        resetForm();
      } else {
        toast.error("Failed to save skill");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error saving skill");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = async () => {
    if (!rowToEdit) return;
    setIsLoading(true);
    setOpenConfirm(false);
    try {
      setSkillId(rowToEdit.skillId);
      const encrp = encryptPayload(rowToEdit.skillId);
      const res = await editSkillList(encrp);
      const skillData = res.data.data;

      if (skillData) {
        setSkillName(skillData.skillName || "");
        setDescription(skillData.description || "");
        setSelectedType(skillData.counsellingType?.counsellTypeId || "");
      }
    } catch (err) {
      console.error("Error fetching skill details:", err);
    } finally {
      setOpenConfirm(false);
      setRowToEdit(null);
      setIsLoading(false);
    }
  };

  const toggleStatus = async (row) => {
      setIsLoading(true);
      try {
        const cipherText = encryptPayload({
          skillId:row.skillId,
          status:row.isActive
        });
        const res = await toggleSkill(cipherText);
  
        if (res?.data?.outcome) {
          toast.success(res?.data?.message || "Status updated successfully ");
          fetchData();
        } else {
          toast.error(res?.data?.message || "Failed to update status ");
        }
      } catch (err) {
        console.error("Error updating status:", err);
        toast.error("Something went wrong while updating status ");
      } finally {
        setIsLoading(false);
      }
    };

  const resetForm = () => {
    setDescription("");
    setSkillName("");
    setSelectedType(null);
  };

    const openEditModal = (row) => {
    setRowToEdit(row);
    setOpenConfirm(true);
  };
  const filteredData = (skills || []).filter(
    (row) =>
      row?.skillName?.toLowerCase().includes(searchText.toLowerCase()) ||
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
      center: true
    },
    { name: "Skill Name", selector: (row) => row.skillName },
    { name: "Description", selector: (row) => row.description },
        {
      name: "Action",
      cell: (row) => (
        <ActionButtons
          row={row}
          onEdit={() => openEditModal(row)}
          onToggleStatus={() => toggleStatus(row)}
          editDisabled={!row.isActive}
        />
      ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,

      center: true,
    },
  ];

  return (
    <>
      {isLoading && <Loader />}

      <div className="p-3 bg-white shadow-md rounded-lg border border-gray-200 mb-4">
        <CardHeading props="Add Skill for Counselling Type" />
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3} alignItems="center" mt={1} mb={2}>
            <Grid item xs={12} md={3}>
              <TextField
                select
                label="Counselling Type"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                size="small"
                sx={{ width: "250px" }}
              >
                <MenuItem value="">--Select--</MenuItem>
                {counsellingTypes.map((type) => (
                  <MenuItem
                    key={type.counsellTypeId}
                    value={type.counsellTypeId} 
                  >
                    {type.counsellTypeName}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                label="Skill Name"
                value={skillName}
                onChange={(e) => setSkillName(e.target.value)}
                size="small"
                sx={{ width: "250px" }}
                inputProps={{ maxLength: 50 }}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <TextField
                label="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                size="small"
                sx={{ width: "250px" }}
                inputProps={{ maxLength: 200 }}
              />
            </Grid>
         <Box mt={4} display="flex" gap={2} justifyContent="center">
            <Button variant="contained" color="success" onClick={handleSubmit}>
              {skillId ? "Update" : "Submit"}
            </Button>

            <Button variant="contained" color="error" onClick={resetForm}>
              Cancel
            </Button>
          </Box>
          </Grid>
        </form>
      </div>

      <div className="p-3 bg-white shadow-md rounded-lg border border-gray-200 mb-4">
        <CardHeading props="Skill List" />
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
              )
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
            marginTop: 16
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
        description="Are you sure you want to edit this skill?"
        onClose={() => setOpenConfirm(false)}
        onConfirm={handleEdit}
        disableBackdropClick={true}
      />
    </>
  );
};

export default CounsellingSkill;
