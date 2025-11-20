import { useEffect, useState } from "react";
import CardHeading from "../../components/common/CardHeading";
import { getMeetingList, markParticipation, getMeetingResources, saveMeetingResources, getMemberParticipated } from "../../services/meetingManagementServices";
import Loader from "../../components/common/Loader";
import { useNavigate } from "react-router-dom";
import { viewDocumentAdd } from "../../services/LearningTypeService";

import {
  Button,
  InputAdornment,
  MenuItem,
  Modal,
  Box,
  Select,
  TextField,
  Typography,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Checkbox,
  Card,
  CardContent,
  IconButton,
  Chip,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";
import { 
  FaUpload, 
  FaEye, 
  FaTimes, 
  FaCloudUploadAlt, 
  FaFilePdf, 
  FaFileWord, 
  FaFileExcel, 
  FaFileImage,
  FaDownload,
  FaPlus
} from "react-icons/fa";
import ReusableDataTable from "../../components/common/ReusableDataTable";
import { encryptPayload } from '../../crypto/encryption';
import { toast } from "react-toastify";
import CloseIcon from "@mui/icons-material/Close";

const MeetingParticipation = () => {
  const navigate = useNavigate();
  const [tableData, setTableData] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [ setOpenUploadModal] = useState(false);
  const [openResourcesModal, setOpenResourcesModal] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [meetingTitleName, setMeetingTitleName] = useState('');
  const [attendedMember, setAttendedMember] = useState([]);
  const [isloading, setIsLoading] = useState(false);
  const [meetingId, setMeetingId] = useState('');
  const [memberParticipated, setMemberParticipated] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [modalPage, setModalPage] = useState(0);
  const [modalRowsPerPage, setModalRowsPerPage] = useState(10);

  // Upload modal states
  const [documentName, setDocumentName] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentMeeting, setCurrentMeeting] = useState(null);

  // Resources modal states
  const [meetingResources, setMeetingResources] = useState([]);
  const [newResources, setNewResources] = useState([]);

  const fetchMeetings = async () => {
    setIsLoading(true);
    try {
      const res = await getMeetingList();
      console.log(res);
      setTableData(res?.data?.data || []);
    } catch (error) {
      console.error("Error fetching meeting list:", error);
    }finally{
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetings();
  }, []);

  const filteredData = (tableData || []).filter(
    (row) =>
      (row?.meetingTitle || "")
        .toLowerCase()
        .includes(searchText.toLowerCase()) ||
      (row?.meetingCategory || "")
        .toLowerCase()
        .includes(searchText.toLowerCase()) ||
      (row?.venue || "").toLowerCase().includes(searchText.toLowerCase())
  );

  const paginatedData = filteredData.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  const handleOpenModal = () => setOpenModal(true);
  
  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedRows([]);
    setAttendedMember([]);
    setModalPage(0);
  };

  // Upload Modal Handlers
  const handleOpenUploadModal = (meeting) => {
    setCurrentMeeting(meeting);
    setOpenUploadModal(true);
  };

  const handleCloseUploadModal = () => {
    setOpenUploadModal(false);
    setDocumentName('');
    setSelectedFiles([]);
    setUploadProgress(0);
    setCurrentMeeting(null);
    setNewResources([]);
  };

  // Resources Modal Handlers
  const handleOpenResourcesModal = async (meeting) => {
    setCurrentMeeting(meeting);
    setIsLoading(true);
    try {
      // Encrypt meeting ID for API call
      const encryptedId = encryptPayload(meeting.meetingId.toString());
      console.log(encryptedId);
      const res = await getMeetingResources(encryptedId);
      
      if (res?.data?.outcome) {
        setMeetingResources(res.data.data || []);
        setOpenResourcesModal(true);
      } else {
        toast.error(res?.data?.message || "Failed to fetch resources");
      }
    } catch (error) {
      console.error("Error fetching resources:", error);
      toast.error("Error fetching meeting resources");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseResourcesModal = () => {
    setOpenResourcesModal(false);
    setMeetingResources([]);
    setCurrentMeeting(null);
  };


  const getMemberParticpatedData = async (meeting) => {
  try {
    setIsLoading(true);

    handleOpenModal();

    setMeetingTitleName(meeting?.meetingTitle);
    setMeetingId(meeting?.meetingId);

    const encryptedId = encryptPayload(meeting.meetingId.toString());
    const res = await getMemberParticipated(encryptedId);

    if (res?.data?.outcome) {
      const members = res.data.data || [];

      setMemberParticipated(members);

      const initiallySelected = members
        .filter((m) => m.isParticipate === true)
        .map((m) => m.meetingMemberId);

      setSelectedRows(initiallySelected);
      setAttendedMember(initiallySelected);
    } else {
      toast.error(res?.data?.message || "Failed to fetch member participation");
      // if failed, optional: close modal
      // handleCloseModal();
    }
  } catch (error) {
    console.error("Error fetching member participation:", error);
    toast.error("Error fetching member participation");
    // handleCloseModal();
  } finally {
    setIsLoading(false);
  }
};


  // const getMemberParticpatedData = (mem) => {
  //   handleOpenModal();
  //   setMeetingTitleName(mem?.meetingTitle);
  //   setMeetingId(mem?.meetingId);
  //   setMemberParticipated(mem.members);

  //   const initiallySelected = mem.members
  //     .filter((m) => m.isParticipate === true)
  //     .map(m => m.meetingMemberId);
    
  //   setSelectedRows(initiallySelected);
  //   setAttendedMember(initiallySelected);
  // };

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const allIds = memberParticipated.map(member => member.meetingMemberId);
      setSelectedRows(allIds);
      setAttendedMember(allIds);
      return;
    }
    setSelectedRows([]);
    setAttendedMember([]);
  };

  const handleCheckboxClick = (event, meetingMemberId) => {
    const selectedIndex = selectedRows.indexOf(meetingMemberId);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selectedRows, meetingMemberId);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selectedRows.slice(1));
    } else if (selectedIndex === selectedRows.length - 1) {
      newSelected = newSelected.concat(selectedRows.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selectedRows.slice(0, selectedIndex),
        selectedRows.slice(selectedIndex + 1),
      );
    }

    setSelectedRows(newSelected);
    setAttendedMember(newSelected);
  };

  const isSelected = (meetingMemberId) => selectedRows.indexOf(meetingMemberId) !== -1;

  const paginatedModalData = memberParticipated.slice(
    modalPage * modalRowsPerPage,
    modalPage * modalRowsPerPage + modalRowsPerPage
  );

  // File Upload Handlers for Multiple Files
  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    if (files.length > 0) {
      const newResources = files.map(file => ({
        file,
        documentName: file.name.split('.')[0],
        meetingId: currentMeeting?.meetingId
      }));
      setNewResources(prev => [...prev, ...newResources]);
    }
  };

  const handleRemoveFile = (index) => {
    setNewResources(prev => prev.filter((_, i) => i !== index));
  };

  const handleDocumentNameChange = (index, newName) => {
    setNewResources(prev => 
      prev.map((resource, i) => 
        i === index ? { ...resource, documentName: newName } : resource
      )
    );
  };

 const handleUpload = async (e) => {
  e.preventDefault();

  try {
    setIsLoading(true);

    // Validation before upload
    for (let i = 0; i < newResources.length; i++) {
      const row = newResources[i];
      const isDocumentNameValid =
        row.documentName && row.documentName.trim().length > 0;
      const hasValidFile = row.file instanceof File || row.uploadedDoc;

      if (!isDocumentNameValid || !hasValidFile) {
        toast.error(`Please fill all required fields in row ${i + 1}!`);
        setIsLoading(false);
        return;
      }
    }

    // Prepare payload (list of MeetingResourceDto)
    const dataToEncrypt = newResources.map((row) => ({
      documentId: row.documentId || null,
      documentName: row.documentName,
      uploadedDoc: row.uploadedDoc || (row.file ? row.file.name : ""),
      meetingId: currentMeeting?.meetingId,
    }));

    // Encrypt or directly stringify payload
     const encryptedPayload = encryptPayload(JSON.stringify(dataToEncrypt));

    // Prepare FormData
    const formData = new FormData();
    formData.append("cipherText", encryptedPayload);

    // Append all files
    newResources.forEach((row) => {
      if (row.file instanceof File) {
        formData.append("docFile", row.file);
      }
    });


    const res = await saveMeetingResources(formData);

    if (res?.data?.outcome) {
      toast.success("Meeting resources uploaded successfully!");
      setNewResources([{ documentName: "", file: null }]);
      handleCloseUploadModal();
      navigate("/meeting-participation");
    } else {
      toast.error(res?.data?.message || "Failed to upload resources.");
    }
  } catch (error) {
    console.error(error);
    toast.error("Error uploading meeting resources");
  } finally {
    setIsLoading(false);
  }
};



  const getFileIcon = (fileName) => {
    const ext = fileName?.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'pdf': return <FaFilePdf style={{ color: '#ff4444', fontSize: '24px' }} />;
      case 'doc': case 'docx': return <FaFileWord style={{ color: '#2b579a', fontSize: '24px' }} />;
      case 'xls': case 'xlsx': return <FaFileExcel style={{ color: '#217346', fontSize: '24px' }} />;
      case 'jpg': case 'jpeg': case 'png': case 'gif': return <FaFileImage style={{ color: '#ff6d00', fontSize: '24px' }} />;
      default: return <FaCloudUploadAlt style={{ color: '#666', fontSize: '24px' }} />;
    }
  };

  const handleDownloadResource = async (filePath) => {
  try {
    if (!filePath) {
      toast.error("No file available to view.");
      return;
    }

    const res = await viewDocumentAdd(null, {
      params: {
        moduleName: "MEETING_DOC",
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

    // ♻️ Clean up URL after few seconds
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  } catch (error) {
    console.error("Error viewing file:", error);
    toast.error("Failed to open file.");
  }
};


  const columns = [
    {
      name: "Sl. No.",
      selector: (row, index) => (page - 1) * rowsPerPage + index + 1,
      width: "80px",
      center: true,
    },
    { name: "Meeting Title", cell: (row) => row.meetingTitle, width: "150px", },
    { name: "Meeting Category", cell: (row) => row.meetingCategory },
    { name: "Venue", cell: (row) => row.venue },
    { name: "Meeting Date", selector: (row) => row.meetingDate },
    { name: "Start Time", selector: (row) => row.startTime },
    { name: "End Time", selector: (row) => row.endTime },
    { name: "Meeting Agenda", cell: (row) => row.agenda },
    {
      name: "Action",
      width: "150px",
      cell: (row) => (
        <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
          <Button
            variant="contained"
            color="primary"
            onClick={() => getMemberParticpatedData(row)}
            sx={{
              minWidth: "36px",
              width: "35px",
              height: "35px",
              p: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <FaEye size={18} />
          </Button>

          <Button
            variant="contained"
            color="secondary"
            onClick={() => handleOpenResourcesModal(row)}
            sx={{
              minWidth: "36px",
              width: "35px",
              height: "35px",
              p: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <FaUpload />
          </Button>
        </Box>
      ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
      // width: "200px",
    }
  ];

  const handleSubmit = async () => {
    if (!meetingId) {
      toast.error("No meeting selected");
      return;
    }

    const sendData = {
      meetingId: meetingId,
      participantIds: attendedMember
    };
    setIsLoading(true)

    console.log("Submitting data:", sendData);

    try {
      const payload = encryptPayload(sendData);
      const res = await markParticipation(payload);
      console.log(res);
      
      if (res?.data.outcome===true) {
        handleCloseModal();
        toast.success(res?.data.message);
        navigate("/meeting-participation");
        fetchMeetings();
      } else {
        toast.error(res?.data?.message || "Failed to update participation");
      }
    } catch (error) {
      console.error("Error marking participation:", error);
      toast.error("Error updating participation");
    }
    finally {
      setIsLoading(false);
    }
  };


  // Add these handler functions to your component

const handleDocumentPathChange = (index, newPath) => {
  setNewResources(prev => 
    prev.map((resource, i) => 
      i === index ? { ...resource, documentPath: newPath } : resource
    )
  );
};

const validateFileType = (file) => {
  const allowedExtensions = ["pdf", "jpg", "jpeg", "png", "img"];
  const maxSizeMB = 2; // 2 MB limit
  const maxSizeBytes = maxSizeMB * 1024 * 1024;

  const extension = file.name.split(".").pop().toLowerCase();

  if (!allowedExtensions.includes(extension)) {
    toast.error("Invalid file! Only PDF, JPG, JPEG, PNG, IMG formats are allowed.");
    return false;
  }

  if (file.size > maxSizeBytes) {
    toast.error(`File too large! Maximum allowed size is ${maxSizeMB} MB.`);
    return false;
  }

  return true;
};



const handleFileSelectForRow = (event, index) => {
  const file = event.target.files[0];
  if (!file) return;

  if (!validateFileType(file)) {
    event.target.value = ""; 
    return;
  }

  setNewResources(prev =>
    prev.map((resource, i) =>
      i === index
        ? {
            ...resource,
            file: file,
            documentName:
              resource.documentName || file.name.split(".")[0],
            documentPath: resource.documentPath || file.name,
          }
        : resource
    )
  );
};


const handleBulkFileSelect = (event) => {
  const files = Array.from(event.target.files);
  if (files.length === 0) return;

  const validFiles = files.filter((file) => validateFileType(file));

  if (validFiles.length === 0) {
    toast.error("Only valid files (PDF, JPG, PNG, IMG) under 2MB are allowed.");
    return;
  }

  const newResourcesToAdd = validFiles.map(file => ({
    file,
    documentName: file.name.split('.')[0],
    documentPath: file.name,
    meetingId: currentMeeting?.meetingId,
  }));

  setNewResources(prev => [...prev, ...newResourcesToAdd]);
};


  return (
    <div>
       <Loader loading={isloading} />
      <div className="p-3 bg-white shadow-md rounded-lg border border-gray-200 mb-4">
        <CardHeading props={"Meeting Participation"} />

        <div
          style={{ display: "flex", justifyContent: "end", marginBottom: 16 }}
        >
          <TextField
            size="small"
            placeholder="Search..."
            value={searchText}
            autoComplete="off"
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

        <ReusableDataTable data={paginatedData} columns={columns} />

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
              sx={{
                width: 70,
                height: 35,
                borderRadius: "8px",
                backgroundColor: "#f9f9f9",
              }}
            >
              {[10, 20, 30, 50].map((n) => (
                <MenuItem key={n} value={n}>
                  {n}
                </MenuItem>
              ))}
            </Select>
          </div>

          <Pagination
            count={Math.ceil(filteredData.length / rowsPerPage)}
            page={page}
            onChange={(e, value) => setPage(value)}
            variant="outlined"
            color="primary"
            size="medium"
          />
        </div>
      </div>

      {/* Participation Modal */}
      <Modal open={openModal} onClose={handleCloseModal} style={{zIndex:"99"}}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: { xs: "95%", sm: "90%", md: "80%" },
            bgcolor: "background.paper",
            borderRadius: 2,
            boxShadow: 24,
            p: 3,
            maxHeight: "90vh",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Typography
            variant="h6"
            sx={{
              mb: 2,
              fontWeight: "bold",
              color: "#333",
              textAlign: "center",
            }}
          >
            {meetingTitleName} 
          </Typography>

          <TableContainer
            component={Paper}
            sx={{
              flex: 1,
              overflow: "auto",
              borderRadius: 2,
              border: "1px solid #e0e0e0",
              boxShadow: "0px 2px 6px rgba(0,0,0,0.05)",
            }}
          >
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow
                  sx={{
                    backgroundColor: "#f7f9fc",
                    "& th": {
                      fontWeight: "bold",
                      color: "#333",
                      borderBottom: "2px solid #b7e7fa",
                      borderRight: "1px solid #e0e0e0",
                      whiteSpace: "nowrap",
                    },
                    "& th:last-child": { borderRight: "none" },
                  }}
                >
                  <TableCell padding="checkbox" sx={{ width: "50px" }}>
                    <Checkbox
                      color="primary"
                      indeterminate={
                        selectedRows.length > 0 &&
                        selectedRows.length < memberParticipated.length
                      }
                      checked={
                        memberParticipated.length > 0 &&
                        selectedRows.length === memberParticipated.length
                      }
                      onChange={handleSelectAllClick}
                    />
                  </TableCell>
                  <TableCell><strong>Sl. No.</strong></TableCell>
                  <TableCell><strong>Member Name</strong></TableCell>
                  <TableCell><strong>Mobile</strong></TableCell>
                  <TableCell><strong>Designation</strong></TableCell>
                  <TableCell><strong>Member Type</strong></TableCell>
                  <TableCell><strong>Participated</strong></TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {paginatedModalData.map((member, index) => {
                  const isItemSelected = isSelected(member.meetingMemberId);
                  const labelId = `enhanced-table-checkbox-${index}`;

                  return (
                    <TableRow
                      key={member.meetingMemberId}
                      hover
                      role="checkbox"
                      aria-checked={isItemSelected}
                      tabIndex={-1}
                      selected={isItemSelected}
                      sx={{
                        backgroundColor: index % 2 === 0 ? "#ffffff" : "#f9fafc",
                        "&:hover": {
                          backgroundColor: "#e8f5ff",
                        },
                        borderBottom: "1px solid #e0e0e0",
                      }}
                    >
                      <TableCell padding="checkbox" sx={{ width: "50px" }}>
                        <Checkbox
                          color="primary"
                          checked={isItemSelected}
                          inputProps={{ "aria-labelledby": labelId }}
                          onChange={(event) =>
                            handleCheckboxClick(event, member.meetingMemberId)
                          }
                        />
                      </TableCell>
                      <TableCell>{modalPage * modalRowsPerPage + index + 1}</TableCell>
                      <TableCell>{member.memberName || "—"}</TableCell>
                      <TableCell>{member.mobile || "—"}</TableCell>
                      <TableCell>{member.designation || "—"}</TableCell>
                      <TableCell>{member.memberType || "—"}</TableCell>
                      <TableCell>
                        <span
                          style={{
                            color: member.isParticipate ? "#2e7d32" : "#d32f2f",
                            fontWeight: 600,
                          }}
                        >
                          {member.isParticipate ? "Yes" : "No"}
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        
          <Box sx={{ display: "flex", justifyContent: "end", mt: 2, gap: 1 }}>
            <Button 
              variant="contained" 
              color="success" type="submit"
              onClick={handleSubmit}
              disabled={selectedRows.length === 0}
            >
              Submit 
            </Button>
            <Button variant="contained" color="error" onClick={handleCloseModal}>
              Close
            </Button>
          </Box>
        </Box>
      </Modal>

      {/* Resources Management Modal */}
      <Dialog 
        open={openResourcesModal} 
        onClose={handleCloseResourcesModal} 
        maxWidth="md" 
        fullWidth
        style={{zIndex:"99"}}
      >
        <DialogTitle>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Typography variant="h6" sx={{ fontWeight: "bold" }}>
              {currentMeeting?.meetingTitle}
            </Typography>
            <IconButton onClick={handleCloseResourcesModal}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent>
          {/* Existing Resources */}
          <Card sx={{ mb: 3, mt: 1 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold", color: "#333" }}>
                Existing Resources ({meetingResources.length})
              </Typography>
              
              {meetingResources.length > 0 ? (
                <List>
                  {meetingResources.map((resource, index) => (
                    <div key={resource.resourceId || index}>
                      <ListItem
                        secondaryAction={
                          <Box sx={{ display: "flex", gap: 1 }}>
                            <IconButton 
                              onClick={() => handleDownloadResource(resource.uploadedDoc)}
                              color="primary"
                            >
                              <FaDownload />
                            </IconButton>
                            {/* <IconButton 
                              onClick={() => handleDeleteResource(resource.uploadedDoc)}
                              color="error"
                            >
                              <FaTrash />
                            </IconButton> */}
                          </Box>
                        }
                      >
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: 'primary.main' }}>
                            {getFileIcon(resource.documentPath)}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={resource.documentName}
                          secondary={resource.documentPath}
                        />
                      </ListItem>
                      {index < meetingResources.length - 1 && <Divider />}
                    </div>
                  ))}
                </List>
              ) : (
                <Typography variant="body2" sx={{ color: "text.secondary", textAlign: "center", py: 3 }}>
                  No resources found for this meeting.
                </Typography>
              )}
            </CardContent>
          </Card>

          {/* Add New Resources */}
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: "bold", color: "#333" }}>
                  Add New Resources
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<FaPlus />}
                  onClick={() => {
                    setNewResources(prev => [...prev, {
                      documentName: '',
                      documentPath: '',
                      file: null,
                      meetingId: currentMeeting?.meetingId
                    }]);
                  }}
                  sx={{
                    background: "linear-gradient(135deg, #28a745 0%, #20c997 100%)",
                    '&:hover': {
                      background: "linear-gradient(135deg, #218838 0%, #1e9e8a 100%)",
                    },
                  }}
                >
                  Add Row
                </Button>
              </Box>

              {/* Manual Input Form */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" sx={{ mb: 2, color: "#666", fontStyle: "italic" }}>
                  Add resources manually by entering document name and file path, or use the upload option below.
                </Typography>
                
                {newResources.map((resource, index) => (
                  <Card key={index} sx={{ mb: 2, p: 2, border: "1px solid #e0e0e0", backgroundColor: "#fafafa" }}>
                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={5}>
                        <TextField
                          fullWidth
                          size="small"
                          label={
                            <>
                              Document Name <span style={{ color: "red" }}>*</span>
                            </>
                          }
                          value={resource.documentName}
                          onChange={(e) => handleDocumentNameChange(index, e.target.value)}
                          placeholder="Enter document name"
                        />
                      </Grid>
                      <Grid item xs={5}>
                        <Button
                          variant="outlined"
                          component="label"
                          fullWidth
                          sx={{
                            textTransform: "none",
                            fontSize: "0.85rem",
                            height: "40px",
                          }}
                        >
                          <span>
                            {resource.file
                              ? resource.file.name
                              : (
                                <>
                                  Choose File (PDF / JPG / PNG / IMG / JPEG)
                                  <span style={{ color: "red" }}> *</span>
                                </>
                              )
                            }
                          </span>
                          <input
                            type="file"
                            hidden
                            accept=".pdf,.jpg,.jpeg,.png,.img"
                            onChange={(e) => handleFileSelectForRow(e, index)}
                          />
                        </Button>

                      </Grid>
                      <Grid item xs={2}>
                        <Box sx={{ display: "flex", gap: 1 }}>
                          {/* File Upload for this row */}
                          <IconButton 
                            onClick={() => document.getElementById(`file-input-${index}`).click()}
                            color="primary"
                            size="small"
                            title="Upload file"
                          >
                            <FaCloudUploadAlt />
                          </IconButton>
                          <input
                            id={`file-input-${index}`}
                            type="file"
                            style={{ display: "none" }}
                            onChange={(e) => handleFileSelectForRow(e, index)}
                            accept=".pdf,.jpg,.jpeg,.png,"
                          />
                          
                          <IconButton 
                            onClick={() => handleRemoveFile(index)}
                            color="error"
                            size="small"
                            title="Remove row"
                          >
                            <FaTimes />
                          </IconButton>
                        </Box>
                      </Grid>
                    </Grid>
                    
                    {/* File info display */}
                    {resource.file && (
                      <Box sx={{ mt: 1, p: 1, backgroundColor: "#e8f5e8", borderRadius: 1 }}>
                        <Typography variant="caption" sx={{ color: "#2e7d32", fontWeight: "bold" }}>
                          File attached: {resource.file.name} ({(resource.file.size / 1024).toFixed(2)} KB)
                        </Typography>
                      </Box>
                    )}
                  </Card>
                ))}
              </Box>

              {/* Alternative: Bulk File Upload */}
              

              {/* Upload Progress */}
              {uploadProgress > 0 && (
                <Box sx={{ mt: 2 }}>
                  <LinearProgress 
                    variant="determinate" 
                    value={uploadProgress} 
                    sx={{ 
                      height: 8, 
                      borderRadius: 4,
                      backgroundColor: '#f0f0f0',
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: '#28a745',
                        borderRadius: 4,
                      }
                    }} 
                  />
                  <Typography variant="body2" sx={{ textAlign: "center", mt: 1, color: "#495057" }}>
                    Uploading... {uploadProgress}%
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </DialogContent>

        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button
            variant="contained"
            onClick={handleUpload}
            disabled={newResources.length === 0 || isloading || !newResources.every(r => r.documentName && r.documentPath)}
            startIcon={<FaUpload />}
            type="submit" 
            color="success"
          >
            {isloading ? 'Uploading...' : `Save ${newResources.length} Resources`}
          </Button>
           <Button
            variant="contained"
            color="error"
            onClick={handleCloseResourcesModal}
            disabled={isloading}
          >
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default MeetingParticipation;