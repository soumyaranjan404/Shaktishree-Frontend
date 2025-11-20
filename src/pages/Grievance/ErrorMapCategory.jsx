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
  saveSubCategory,
  getErrorSubCategory,
  toggleErrorSubCategoryStatus, 
  getErrorSubCategoryByCode, 
} from '../../services/grievanceServices';
import ReusableDataTable from '../../components/common/ReusableDataTable';
import CardHeading from '../../components/common/CardHeading';
import Loader from '../../components/common/Loader';
import ActionButtons from '../../components/common/ActionButtons';
import ReusableDialog from '../../components/common/ReusableDialog';

const ErrorMapCategory =() =>{

      const [loading, setLoading] = useState(false);
      const [submitLoading, setSubmitLoading] = useState(false);
      const [editLoading, setEditLoading] = useState(false);
      const [toggleLoading, setToggleLoading] = useState(false);
      const [dialogOpen, setDialogOpen] = useState(false);
      const [selectedRow, setSelectedRow] = useState(null);
      const [category, setCategory] = useState([]);
      const [subCategory, setSubCategory] = useState([]);
      const [searchText, setSearchText] = useState('');
      const [page, setPage] = useState(1);
      const [rowsPerPage, setRowsPerPage] = useState(10);
    
      const [info, setInfo] = useState({
        errorCategoryMapId:'',
        categoryId: '',
        categoryDescType: '',
        categoryDescCode:null
    });
    
      const [errors, setErrors] = useState({
        categoryId: '',
        categoryDescType: '',
      });
    
      const handleCancel = () => {
        setInfo({ errorCategoryMapId: '', categoryId :'', categoryDescType: '', categoryDescCode: null });
        setErrors({ categoryId: '', categoryDescType: '' });
      };
    
    
      const validateForm = () => {
        let isValid = true;
        const newErrors = { categoryId: '', categoryDescType: '' };

        if (!info.categoryId) {
            newErrors.categoryId = 'Error Category Type is required';
            isValid = false;
            }

        // Validate Error Sub Category Name
        if (!info.categoryDescType || info.categoryDescType.trim() === '') {
            newErrors.categoryDescType = 'Error Sub Category Name is required';
            isValid = false;
        } else {
            const nameRegex = /^[A-Za-z\s]+$/;
            if (!nameRegex.test(info.categoryDescType)) {
            newErrors.categoryDescType =
                'Error Sub Category Name should contain only letters and spaces';
            isValid = false;
            } else if (info.categoryDescType.length < 2) {
            newErrors.categoryDescType =
                'Error Sub Category Name should be at least 2 characters';
            isValid = false;
            } else if (info.categoryDescType.length > 100) {
            newErrors.categoryDescType =
                'Error Sub Category Name should not exceed 100 characters';
            isValid = false;
            }
        }

        setErrors(newErrors);
        return isValid;
        };


        const getData = async () => {
          try {
            setLoading(true);
            const res = await getErrorSubCategory();
            console.log(res);
            setCategory(res?.data.data.catList);
            setSubCategory(res?.data.data.subCatList);
          } catch (error) {
            console.error("Error fetching FAQ data:", error);
            toast.error("Error fetching FAQ data");
          } finally {
            setLoading(false);
          }
        };
      
        useEffect(() => {
          getData();
        }, []);
    
      const handleInp = (e) => {
        const { name, value } = e.target;
    
        if (name === 'categoryDescType') {
          if (value === '' || /^[A-Za-z\s]*$/.test(value)) {
            setInfo({ ...info, [name]: value });
            if (errors.errorCategoryType) {
              setErrors({ ...errors, errorCategoryType: '' });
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
          const res = await saveSubCategory(payload);
    
          if (res?.data?.outcome) {
            toast.success(res?.data?.message || 'Saved successfully');
          } else {
            toast.error(res?.data?.message || 'Something went wrong');
          }
    
          handleCancel();
          getData();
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
          const payload = encryptPayload(row.subCategoryCode);
          const res = await getErrorSubCategoryByCode(payload);

          if (res?.data?.data) {
            const api = res.data.data;

            setInfo({
              errorCategoryMapId: api.errorCategoryMapId || "",
              
              categoryId: api.grvErrorCategory
                ? String(api.grvErrorCategory.errorCategoryId)
                : "",

              categoryDescType: api.categoryDescType || "",
              
              categoryDescCode: api.categoryDescCode || null,
            });

            setErrors({ categoryId: "", categoryDescType: "" });
          }
        } catch (err) {
          console.error("Error editing error category:", err);
        } finally {
          setEditLoading(false);
        }
      };

    
      // ✅ Toggle Status
      const toggleStatus = async (row) => {
        try {
          setToggleLoading(true);
          const payload = encryptPayload(row.subCategoryCode);
          const res = await toggleErrorSubCategoryStatus(payload);
          console.log(res);
          
          toast.success(res?.data?.message || 'Status updated');
          getData();
        } catch (err) {
          console.error('Error toggling status:', err);
        } finally {
          setToggleLoading(false);
        }
      };

    // ✅ Search + Pagination
  const filteredData = (subCategory || []).filter(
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
      selector: (row) => row.categoryName,
      sortable: true,
    },
    {
      name: 'Error Sub Category Name',
      selector: (row) => row.subCategoryName,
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

  if (loading && subCategory.length === 0) {
    return <Loader loading={true} />;
  }

    return <>
        <Loader loading={submitLoading || editLoading || toggleLoading} />

      <ReusableDialog
        open={dialogOpen}
        title="Confirm Edit"
        description="Are you sure you want to edit this error sub category?"
        onClose={handleDialogClose}
        onConfirm={handleDialogConfirm}
      />

      {/* ---------- Form ---------- */}
      <div className="p-3 bg-white shadow-md rounded-lg border border-gray-200 mb-4">
        <CardHeading props={'Error Sub Category'} />

        <form
            className="bg-white p-6 rounded-2xl shadow-md grid grid-cols-12 gap-6"
            onSubmit={handleSubmit}
          >
            {/* Error Category Type */}
            <div className="col-span-12 md:col-span-3">
              <TextField
                select
                label={
                  <span>
                      Error Category Type <span style={{ color: "red" }}>*</span>
                  </span>
                  }
                value={info.categoryId || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  setInfo((prev) => ({
                    ...prev,
                    categoryId: val,
                  }));
                  if (errors.categoryId && val)
                    setErrors((prev) => ({ ...prev, categoryId: '' }));
                }}
                sx={{ width: '100%' }}
                error={!!errors.categoryId}
                helperText={errors.categoryId}
                size="small"
              >
                <MenuItem value="">--Select--</MenuItem>
                {category.map((et) => (
                  <MenuItem key={et.errorCategoryId} value={String(et.errorCategoryId)}>
                    {et.errorCategoryType}
                  </MenuItem>
                ))}
              </TextField>
            </div>

            {/* Error Sub Category */}
            <div className="col-span-12 md:col-span-3">
              <TextField
                label={
                  <span>
                      Error Sub Category Name <span style={{ color: "red" }}>*</span>
                  </span>
                  }
                name="categoryDescType"
                value={info.categoryDescType}
                onChange={handleInp}
                size="small"
                fullWidth
                variant="outlined"
                disabled={submitLoading || editLoading || toggleLoading}
                error={!!errors.categoryDescType}
                helperText={errors.categoryDescType}
              />
            </div>

            {/* Buttons */}
            <div className="col-span-12 md:col-span-4 flex gap-2 items-end">
              <Button
                type="submit"
                variant="contained"
                color="success"
                disabled={submitLoading || editLoading || toggleLoading}
              >
                {info.categoryDescCode ? 'Update' : 'Submit'}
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
        <CardHeading props={'Error Sub Category List'} />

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
};
export default ErrorMapCategory;