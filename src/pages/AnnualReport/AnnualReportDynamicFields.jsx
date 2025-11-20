import { useEffect, useState } from 'react';
import { TextField, Button, Typography } from '@mui/material';
import { encryptPayload } from '../../crypto/encryption';
import {
  getAnnualRepo,
  updateAnnualReport,
  toggleAnnualRepoprt,
  addValuesInDynamicFields,
  getDynamicFieldsValueData,
} from '../../services/AnnualReportAll';
import CardHeading from '../../components/common/CardHeading';
import { toast } from 'react-toastify';
import Loader from '../../components/common/Loader';
import ActionButtons from '../../components/common/ActionButtons';
import ReusableDialog from '../../components/common/ReusableDialog';
import { useNavigate } from 'react-router-dom';

const AnnualReportDynamicFields = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [toggleLoading, setToggleLoading] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [isReadOnly, setIsReadOnly] = useState(false);

  const [tableData, setTableData] = useState([]);

  // Dynamic values per field
  const [fieldValues, setFieldValues] = useState({}); // { [dynamicFieldId]: 'text value' }
  const [fieldFiles, setFieldFiles] = useState({});   // { [dynamicFieldId]: File }
  const [fieldErrors, setFieldErrors] = useState({}); // { [dynamicFieldId]: 'error message' }

  const getTableData = async () => {
    try {
      setLoading(true);

      // Call both APIs together
      const [fieldsRes, valuesRes] = await Promise.all([
        getAnnualRepo(),             // master field definitions
        getDynamicFieldsValueData(), // saved values
      ]);

      const fields = fieldsRes?.data?.data || [];
      const values = valuesRes?.data?.data || [];

      // If API returns values for all colleges/users,
      // you can filter here based on logged-in college/user
      const filteredValues = values;

      // Map dynamicFieldId -> value row
      const valueMap = new Map(
        (filteredValues || []).map((v) => [v.dynamicFieldId, v])
      );

      const initialValues = {};
      const initialFiles = {};
      let hasAnySavedValue = false;

      const mergedFields = fields.map((row) => {
        const id = row.dynamicFieldId;
        const valueRow = valueMap.get(id);

        if (valueRow) {
          hasAnySavedValue = true;

          // copy value row info into field row
          row.dynamicFieldValueId = valueRow.dynamicFieldValueId;
          row.savedFieldValue = valueRow.fieldValues; // text OR file path
          row.savedFieldsType = valueRow.fieldsType;
          row.collegeName = valueRow.collegeName;

          // pre-fill text fields
          if (row.fieldType === 'TEXT') {
            initialValues[id] = valueRow.fieldValues || '';
          } else {
            initialValues[id] = '';
          }
        } else {
          // no value yet
          initialValues[id] = '';
        }

        // we can't reconstruct File object for already uploaded files
        initialFiles[id] = null;

        return row;
      });

      setTableData(mergedFields);
      setFieldValues(initialValues);
      setFieldFiles(initialFiles);

      // if any value exists at all -> view-only mode
      setIsReadOnly(hasAnySavedValue);
    } catch (err) {
      console.error('Error fetching Field Name:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getTableData();
  }, []);

  // Handlers for text and file
  const handleTextChange = (id, value) => {
    setFieldValues((prev) => ({ ...prev, [id]: value }));
    setFieldErrors((prev) => ({ ...prev, [id]: '' }));
  };

  const handleFileChange = (id, event) => {
  const file = event.target.files?.[0] || null;

  if (file) {
    const allowedTypes = [
      "image/png",
      "image/jpg",
      "image/jpeg",
      "application/pdf"
    ];

    if (!allowedTypes.includes(file.type)) {
      setFieldErrors((prev) => ({
        ...prev,
        [id]: "Only PNG, JPG, JPEG, or PDF files are allowed",
      }));
      return;
    }
  }

  setFieldFiles((prev) => ({ ...prev, [id]: file }));
  setFieldErrors((prev) => ({ ...prev, [id]: '' }));
};


  // Validation over all fields
  const validateForm = () => {
    if (isReadOnly) {
      return true;
    }

    const newErrors = {};
    let isValid = true;

    (tableData || []).forEach((row) => {
      const id = row.dynamicFieldId;

      if (row.fieldType === 'TEXT') {
        const val = (fieldValues[id] || '').trim();
        if (!val) {
          newErrors[id] = 'Please enter a value';
          isValid = false;
        }
      }

      if (row.fieldType === 'FILE') {
        const file = fieldFiles[id];
        if (!file) {
          newErrors[id] = 'Please select a file';
          isValid = false;
        }
      }
    });

    setFieldErrors(newErrors);
    return isValid;
  };

  // Submit: collect all values
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isReadOnly) {
      toast.error('You have already submitted this report. Only view is allowed.');
      return;
    }

    if (!validateForm()) {
      return;
    }

    try {
      setSubmitLoading(true);

      const dtoList = (tableData || []).map((row) => {
        const id = row.dynamicFieldId;

        return {
          dynamicFieldValueId: row.dynamicFieldValueId || null,
          dynamicFieldId: id,
          fieldValues:
            row.fieldType === 'TEXT'
              ? (fieldValues[id] || '').trim()
              : null,
          fieldsType: row.fieldType,
          isActive: true,
        };
      });

      const cipherText = encryptPayload(dtoList);

      const formData = new FormData();
      formData.append('cipherText', cipherText);

      (tableData || []).forEach((row) => {
        const id = row.dynamicFieldId;
        if (row.fieldType === 'FILE' && fieldFiles[id]) {
          formData.append('fieldsValueMultipart', fieldFiles[id]);
        }
      });

      const res = await addValuesInDynamicFields(formData);

      if (res?.data?.outcome) {
        toast.success(res.data.message || 'Saved successfully');
        navigate("/get-dynamic-field-Values");
      } else {
        toast.error(
          res?.data?.message || 'Error while saving Annual Report Details'
        );
      }

      // Reset UI (though after first submit you'll be in read-only mode due to getTableData)
      const clearedValues = {};
      const clearedFiles = {};
      (tableData || []).forEach((row) => {
        clearedValues[row.dynamicFieldId] = '';
        clearedFiles[row.dynamicFieldId] = null;
      });
      setFieldValues(clearedValues);
      setFieldFiles(clearedFiles);
      setFieldErrors({});

      await getTableData();
    } catch (err) {
      console.error('Error saving Annual Report:', err);
      toast.error('Error while saving Annual Report');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleCancel = () => {
    if (isReadOnly) return; // nothing to cancel in view-only mode

    const clearedValues = {};
    const clearedFiles = {};
    (tableData || []).forEach((row) => {
      clearedValues[row.dynamicFieldId] = '';
      clearedFiles[row.dynamicFieldId] = null;
    });
    setFieldValues(clearedValues);
    setFieldFiles(clearedFiles);
    setFieldErrors({});
  };

  // Edit dialog handlers (if you still need these for master field config)
  const handleEditClick = (row) => {
    setSelectedRow(row);
    setDialogOpen(true);
  };

  const handleDialogConfirm = async () => {
    setDialogOpen(false);
    if (selectedRow) {
      await editAnnualReport(selectedRow);
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedRow(null);
  };

  const editAnnualReport = async (row) => {
    try {
      setEditLoading(true);
      const payload = encryptPayload(row.dynamicFieldId);
      const res = await updateAnnualReport(payload);
      const data = res?.data.data;

      console.log('Edit data', data);
    } catch (error) {
      console.log(error);
    } finally {
      setEditLoading(false);
    }
  };

  if (loading && tableData.length === 0) {
    return <Loader loading={true} />;
  }

  return (
    <>
      <ReusableDialog
        open={dialogOpen}
        title="Confirm Edit"
        description="Are you sure you want to edit ?"
        onClose={handleDialogClose}
        onConfirm={handleDialogConfirm}
      />

      <Loader loading={submitLoading || editLoading || toggleLoading} />

      {/* =================== Form Section =================== */}
      <div className="p-3 bg-white shadow-md rounded-lg border border-gray-200 mb-4">
        <CardHeading props={'Add Annual Campus Safety Report'} />

        {isReadOnly && (
          <Typography sx={{ fontSize: '12px', color: '#777', mb: 1 }}>
            You have already submitted this report. Fields are shown with saved values (view-only).
          </Typography>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          {(tableData || []).map((row) => {
            const id = row.dynamicFieldId;
            const errorMsg = fieldErrors[id] || '';

            return (
              <div
                key={id}
                className="grid grid-cols-12 gap-4 items-center border-b border-gray-100 pb-2"
              >
                {/* Field label & description */}
                <div className="col-span-6 md:col-span-4">
                  <Typography sx={{ fontWeight: 600 }}>
                    {row.dynamicFields}
                  </Typography>
                  <Typography
                    sx={{ fontSize: '11px', color: '#888', mt: 0.5 }}
                  >
                    Type:{' '}
                    {row.fieldType === 'FILE'
                      ? 'File'
                      : row.fieldType === 'TEXT'
                      ? 'Text'
                      : '-'}
                  </Typography>
                </div>

                {/* Field input (TEXT / FILE) */}
                <div className="col-span-6 md:col-span-4">
                  {row.fieldType === 'TEXT' && (
                    <TextField
                      size="small"
                      fullWidth
                      label="Value"
                      value={fieldValues[id] || ''}
                      onChange={(e) => handleTextChange(id, e.target.value)}
                      variant="outlined"
                      disabled={
                        isReadOnly || submitLoading || editLoading || toggleLoading
                      }
                      error={!isReadOnly && !!errorMsg}
                      helperText={!isReadOnly ? errorMsg : ''}
                    />
                  )}

                  {row.fieldType === 'FILE' && (
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outlined"
                          component="label"
                          disabled={
                            isReadOnly ||
                            submitLoading ||
                            editLoading ||
                            toggleLoading
                          }
                          size="small"
                        >
                          Choose File
                          <input
                            type="file"
                            hidden
                            accept=".png,.jpg,.jpeg,.pdf"
                            onChange={(e) => handleFileChange(id, e)}
                          />
                        </Button>
                        <span className="text-xs text-gray-600">
                          {fieldFiles[id]?.name ||
                            row.savedFieldValue || // from value API
                            'No file selected'}
                        </span>
                      </div>
                      {!isReadOnly && errorMsg && (
                        <span className="text-xs text-red-500">
                          {errorMsg}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Buttons row */}
          {!isReadOnly && (
            <div className="flex gap-2 justify-center pt-2">
              <Button
                type="submit"
                variant="contained"
                color="success"
                disabled={submitLoading || editLoading || toggleLoading}
              >
                Submit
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
          )}
        </form>
      </div>
    </>
  );
};

export default AnnualReportDynamicFields;
