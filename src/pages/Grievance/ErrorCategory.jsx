import { useEffect, useState } from 'react';
import {
  TextField,
  Button,
  Pagination,
  MenuItem,
  Typography,
  Select,
  InputAdornment,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { toast } from 'react-toastify';
import { encryptPayload } from '../../crypto/encryption';
import {
  saveCategory,
  getAllErrorCategory,
  getErrorCategoryByCode, 
  toggleErrorCategoryStatus, 
} from '../../services/grievanceServices';
import ReusableDataTable from '../../components/common/ReusableDataTable';
import CardHeading from '../../components/common/CardHeading';
import Loader from '../../components/common/Loader';
import ActionButtons from '../../components/common/ActionButtons';
import ReusableDialog from '../../components/common/ReusableDialog';

const ErrorCategory = () => {
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [toggleLoading, setToggleLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [tableData, setTableData] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [info, setInfo] = useState({
    errorCategoryType: '',
    description: '',
    errorCategoryCode: null,
  });

  const [errors, setErrors] = useState({
    errorCategoryType: '',
    errorCategoryDesc: '',
  });

  const handleCancel = () => {
    setInfo({ errorCategoryType: '', description: '', errorCategoryCode: null });
    setErrors({ errorCategoryType: '', errorCategoryDesc: '' });
  };


  const validateForm = () => {
    let isValid = true;
    const newErrors = { errorCategoryType: '', errorCategoryDesc: '' };

    if (info.errorCategoryType.trim() === '') {
      newErrors.errorCategoryType = 'Error category type is required';
      isValid = false;
    } else {
      const nameRegex = /^[A-Za-z\s]+$/;
      if (!nameRegex.test(info.errorCategoryType)) {
        newErrors.errorCategoryType =
          'Error Category Type should contain only letters and spaces';
        isValid = false;
      } else if (info.errorCategoryType.length < 2) {
        newErrors.errorCategoryType =
          'Error Category Type should be at least 2 characters';
        isValid = false;
      }
    }

    if (info.description.trim() === '') {
      newErrors.errorCategoryDesc = 'Description is required';
      isValid = false;
    } else if (info.description.length > 250) {
      newErrors.errorCategoryDesc =
        'Description should not exceed 250 characters';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const getTableData = async () => {
    try {
      setLoading(true);
      const res = await getAllErrorCategory();
      setTableData(res?.data?.data?.catList || []);
    } catch (err) {
      console.error('Error fetching error category list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getTableData();
  }, []);

  const handleInp = (e) => {
    const { name, value } = e.target;

    if (name === 'errorCategoryType') {
      if (value === '' || /^[A-Za-z\s]*$/.test(value)) {
        setInfo({ ...info, [name]: value });
        if (errors.errorCategoryType) {
          setErrors({ ...errors, errorCategoryType: '' });
        }
      }
      return;
    }

    if (name === 'description') {
      if (value.length <= 250) {
        setInfo({ ...info, [name]: value });
        if (errors.errorCategoryDesc) {
          setErrors({ ...errors, errorCategoryDesc: '' });
        }
      }
      return;
    }

    setInfo({ ...info, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setSubmitLoading(true);
      const payload = encryptPayload(info);
      const res = await saveCategory(payload);

      if (res?.data?.outcome) {
        toast.success(res?.data?.message || 'Saved successfully');
      } else {
        toast.error(res?.data?.message || 'Something went wrong');
      }

      handleCancel();
      getTableData();
    } catch (err) {
      console.error('Error saving error category:', err);
    } finally {
      setSubmitLoading(false);
    }
  };

  // ✅ Edit Flow
  const handleEditClick = (row) => {
    setSelectedRow(row);
    setDialogOpen(true);
  };

  const handleDialogConfirm = async () => {
    setDialogOpen(false);
    if (selectedRow) {
      await editErrorCategory(selectedRow);
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedRow(null);
  };

  const editErrorCategory = async (row) => {
    try {
      setEditLoading(true);
      const payload = encryptPayload(row.errorCategoryCode);
      const res = await getErrorCategoryByCode(payload);
      console.log(res);
      if (res?.data?.data) {
        setInfo(res.data.data);
        setErrors({ errorCategoryType: '', errorCategoryDesc: '' });

        // Scroll and focus
        setTimeout(() => {
          const field = document.querySelector('input[name="errorCategoryType"]');
          if (field) {
            field.scrollIntoView({ behavior: 'smooth', block: 'center' });
            field.focus();
          }
        }, 200);
      }
    } catch (err) {
      console.error('Error editing error category:', err);
    } finally {
      setEditLoading(false);
    }
  };

  // ✅ Toggle Status
  const toggleStatus = async (row) => {
    try {
      setToggleLoading(true);
      const payload = encryptPayload(row.errorCategoryCode);
      const res = await toggleErrorCategoryStatus(payload);
      console.log(res);
      
      toast.success(res?.data?.message || 'Status updated');
      getTableData();
    } catch (err) {
      console.error('Error toggling status:', err);
    } finally {
      setToggleLoading(false);
    }
  };

  // ✅ Search + Pagination
  const filteredData = (tableData || []).filter(
    (row) =>
      (row?.errorCategoryType || '')
        .toLowerCase()
        .includes(searchText.toLowerCase()) ||
      (row?.description || '')
        .toLowerCase()
        .includes(searchText.toLowerCase())
  );

  const paginatedData = filteredData.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  const columns = [
    {
      name: 'Sl. No.',
      selector: (row, index) => (page - 1) * rowsPerPage + index + 1,
      width: '80px',
      center: true,
    },
    {
      name: 'Error Category Type',
      selector: (row) => row.errorCategoryType,
      sortable: true,
    },
    {
      name: 'Description',
      selector: (row) => row.errorCategoryDesc,
      sortable: true,
    },
    {
      name: 'Action',
      cell: (row) => (
        <ActionButtons
          row={row}
          onEdit={handleEditClick}
          onToggleStatus={toggleStatus}
          editDisabled={!row.isActive}
          scrollToForm
        />
      ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
    },
  ];

  if (loading && tableData.length === 0) {
    return <Loader loading={true} />;
  }

  return (
    <>
      <Loader loading={submitLoading || editLoading || toggleLoading} />

      <ReusableDialog
        open={dialogOpen}
        title="Confirm Edit"
        description="Are you sure you want to edit this error category?"
        onClose={handleDialogClose}
        onConfirm={handleDialogConfirm}
      />

      {/* ---------- Form ---------- */}
      <div className="p-3 bg-white shadow-md rounded-lg border border-gray-200 mb-4">
        <CardHeading props={'Error Category'} />

        <form
          className="p-6 rounded-2xl shadow-md grid grid-cols-12 gap-6"
          onSubmit={handleSubmit}
        >
            <div className="col-span-12 md:col-span-3">
              <TextField
                label={
                  <span>
                      Error Category Name <span style={{ color: "red" }}>*</span>
                  </span>
                  }
                name="errorCategoryType"
                value={info.errorCategoryType}
                onChange={handleInp}
                size="small"
                fullWidth
                variant="outlined"
                disabled={submitLoading || editLoading || toggleLoading}
                error={!!errors.errorCategoryType}
                helperText={errors.errorCategoryType}
              />
            </div>

            <div className="col-span-12 md:col-span-3">
              <TextField
                label={
                  <span>
                      Error Category Description <span style={{ color: "red" }}>*</span>
                  </span>
                  }
                name="description"
                value={info.description}
                onChange={handleInp}
                size="small"
                fullWidth
                multiline
                rows={1}
                variant="outlined"
                disabled={submitLoading || editLoading || toggleLoading}
                error={!!errors.errorCategoryDesc}
                helperText={errors.errorCategoryDesc}
                inputProps={{
                  maxLength: 250,
                }}
              />
            </div>

            <div className="col-span-12 md:col-span-2 flex gap-2 justify-start">
              <Button
                type="submit"
                variant="contained"
                color="success"
                disabled={submitLoading || editLoading || toggleLoading}
              >
                {info.errorCategoryCode ? 'Update' : 'Submit'}
              </Button>
              <Button
                type="button"
                variant="contained"
                color="error"
                onClick={handleCancel}
                disabled={submitLoading || editLoading || toggleLoading}
              >
                Cancel
              </Button>
            </div>
        </form>
      </div>

      {/* ---------- Table Section ---------- */}
      <div className="p-3 bg-white shadow-md rounded-lg border border-gray-200 overflow-x-auto">
        <CardHeading props={'Error Category List'} />

        {/* Search */}
        <div style={{ display: 'flex', justifyContent: 'end', marginBottom: 16 }}>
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
            disabled={submitLoading || editLoading || toggleLoading}
          />
        </div>

        {/* Table */}
        <ReusableDataTable data={paginatedData} columns={columns} />

        {/* Pagination */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Typography sx={{ fontWeight: 600, fontSize: '14px', color: '#333' }}>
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
                width: 80,
                height: 35,
                borderRadius: '8px',
                backgroundColor: '#f9f9f9',
              }}
              disabled={submitLoading || editLoading || toggleLoading}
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
            size="medium"
            disabled={submitLoading || editLoading || toggleLoading}
          />
        </div>
      </div>
    </>
  );
};

export default ErrorCategory;
