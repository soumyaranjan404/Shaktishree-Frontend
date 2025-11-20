import { useEffect, useState } from 'react';
import {
    Grid,
    TextField,
    Button,
    MenuItem,
    Typography,
} from '@mui/material';
import { toast } from 'react-toastify';
import { encryptPayload } from '../../crypto/encryption';
import {
    saveGrievance,
    getSubCategoryByCategory,
    getGrievanceCategory,
} from '../../services/grievanceServices';
import CardHeading from '../../components/common/CardHeading';
import Loader from '../../components/common/Loader';
import ReusableDialog from '../../components/common/ReusableDialog';
import { useNavigate } from "react-router-dom";

const AddGrievance = () => {

    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [editLoading, setEditLoading] = useState(false);
    const [toggleLoading, setToggleLoading] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [selectedRow, setSelectedRow] = useState(null);
    const [category, setCategory] = useState([]);
    const [subCategory, setSubCategory] = useState([]);

    const [info, setInfo] = useState({
        categoryId: '',
        subCategoryId: '',
        complainantName:'',
        complainantAddress:'',
        contactNo:'',
        emailId:'',
        remarks:'',
        identityCard:'',
        evidenceFiles:''
    });

    const [errors, setErrors] = useState({
        categoryId: '',
        subCategoryId: '',
        complainantName:'',
        complainantAddress:'',
        contactNo:'',
        emailId:'',
        remarks:'',
        identityCard:'',
        evidenceFiles:''
    });

    const handleCancel = () => {
        setInfo({
            categoryId: '',
            subCategoryId: '',
            complainantName: '',
            complainantAddress: '',
            contactNo: '',
            emailId: '',
            remarks: '',
            identityCard: '',
            evidenceFiles: ''
        });

        setErrors({
            categoryId: '',
            subCategoryId: '',
            complainantName: '',
            complainantAddress: '',
            contactNo: '',
            emailId: '',
            remarks: '',
            identityCard: '',
            evidenceFiles: ''
        });
    };

    const validateForm = () => {
        let isValid = true;
        const newErrors = {
            categoryId: '',
            subCategoryId: '',
            complainantName: '',
            complainantAddress: '',
            contactNo: '',
            emailId: '',
            remarks: '',
            identityCard: '',
            evidenceFiles: ''
        };

        if (!info.categoryId) {
            newErrors.categoryId = 'Error Category Type is required';
            isValid = false;
        }

        if (!info.subCategoryId) {
            newErrors.subCategoryId = 'Error Sub Category Type is required';
            isValid = false;
        }

        if (!info.complainantName || info.complainantName.trim() === '') {
            newErrors.complainantName = 'Complainant Name is required';
            isValid = false;
        } else if (!/^[A-Za-z\s]+$/.test(info.complainantName)) {
            newErrors.complainantName = 'Name should contain only letters and spaces';
            isValid = false;
        }

        if (!info.complainantAddress || info.complainantAddress.trim() === '') {
            newErrors.complainantAddress = 'Complainant Address is required';
            isValid = false;
        }

        if (!info.contactNo || !/^[6-9]\d{9}$/.test(info.contactNo)) {
            newErrors.contactNo = 'Enter a valid 10-digit mobile number';
            isValid = false;
        }

        if (!info.emailId || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.emailId)) {
            newErrors.emailId = 'Enter a valid email address';
            isValid = false;
        }

        if (!info.remarks || info.remarks.trim() === '') {
            newErrors.remarks = 'Remarks are required';
            isValid = false;
        } else if (info.remarks.length > 500) {
            newErrors.remarks = 'Remarks should not exceed 500 characters';
            isValid = false;
        }

        if (!info.identityCard) {
            newErrors.identityCard = 'Please upload an Identity Card';
            isValid = false;
        }

        if (!info.evidenceFiles) {
            newErrors.evidenceFiles = 'Please upload supporting documents';
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const getData = async () => {
        try {
            setLoading(true);
            const res = await getGrievanceCategory();
            setCategory(res?.data.data.catList || []);
        } catch (error) {
            console.error("Error fetching FAQ data:", error);
            toast.error("Error fetching FAQ data");
        } finally {
            setLoading(false);
        }
    };

    const fetchSubCategory = async (categoryId) => {
        try {
            const payload = encryptPayload(String(categoryId));
            const res = await getSubCategoryByCategory(payload);

            if (res?.data?.outcome) {
                setSubCategory(res.data.data.subCategoryList || []);
            } else {
                setSubCategory([]);
                toast.error(res?.data?.message || 'Failed to fetch subcategories');
            }
        } catch (err) {
            console.error('Error fetching subcategories:', err);
            setSubCategory([]);
            toast.error('Error fetching subcategories');
        }
    };

    useEffect(() => {
        getData();
    }, []);

    const handleInp = (e) => {
        const { name, value } = e.target;
        setInfo({ ...info, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        try {
            setSubmitLoading(true);

            const formData = new FormData();
            const dataToEncrypt = {
                categoryId: info.categoryId,
                subCategoryId: info.subCategoryId,
                complainantName: info.complainantName,
                complainantAddress: info.complainantAddress,
                contactNo: info.contactNo,
                emailId: info.emailId,
                remarks: info.remarks,
            };

            const encryptedPayload = encryptPayload(JSON.stringify(dataToEncrypt));
            formData.append("cipherText", encryptedPayload);

            if (info.identityCard instanceof File) {
                formData.append("identityCard", info.identityCard);
            }

            if (info.evidenceFiles && Array.isArray(info.evidenceFiles)) {
                info.evidenceFiles.forEach((file) => {
                    if (file instanceof File) {
                        formData.append("evidenceFiles", file);
                    }
                });
            }

            const res = await saveGrievance(formData);

            if (res?.data?.outcome) {
                toast.success(res?.data?.message || "Saved successfully");
                handleCancel();
                // ✅ redirect to list page
                navigate("/grv/grievance-list");
            } else {
                toast.error(res?.data?.message || "Something went wrong");
            }
        } catch (err) {
            console.error("Error saving grievance:", err);
            toast.error("Error saving grievance details");
        } finally {
            setSubmitLoading(false);
        }
    };

    return (
        <>
            <Loader loading={submitLoading || editLoading || toggleLoading} />

            <ReusableDialog
                open={dialogOpen}
                title="Confirm Edit"
                description="Are you sure you want to edit this grievance?"
                onClose={() => setDialogOpen(false)}
                onConfirm={() => setDialogOpen(false)}
            />

            {/* ---------- Form ---------- */}
            <div className="p-3 bg-white shadow-md rounded-lg border border-gray-200 mb-4">
                <CardHeading props={'Add Grievance'} />

                <form onSubmit={handleSubmit}>
                    <Grid container spacing={3} alignItems="center">
                        <Grid xs={12} md={4}>
                            <TextField
                                select
                                label="Error Category Type"
                                size="small"
                                value={info.categoryId || ''}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setInfo((prev) => ({
                                        ...prev,
                                        categoryId: val,
                                        subCategoryId: '',
                                    }));
                                    if (errors.categoryId && val)
                                        setErrors((prev) => ({ ...prev, categoryId: '' }));
                                    if (val) fetchSubCategory(val); 
                                }}
                                sx={{ width: "250px" }}
                                error={!!errors.categoryId}
                                helperText={errors.categoryId}
                            >
                                <MenuItem value="">--Select--</MenuItem>
                                {category.map((et) => (
                                    <MenuItem key={et.errorCategoryId} value={String(et.errorCategoryId)}>
                                        {et.errorCategoryType}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Grid>

                        <Grid xs={12} md={4}>
                            <TextField
                                select
                                label="Error Sub Category Type"
                                value={info.subCategoryId || ''}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setInfo((prev) => ({
                                        ...prev,
                                        subCategoryId: val,
                                    }));
                                    if (errors.subCategoryId && val)
                                        setErrors((prev) => ({ ...prev, subCategoryId: '' }));
                                }}
                                sx={{ width: "250px" }}
                                error={!!errors.subCategoryId}
                                helperText={errors.subCategoryId}
                                size="small"
                                disabled={!subCategory.length} 
                            >
                                <MenuItem value="">--Select--</MenuItem>
                                {subCategory.map((sc) => (
                                    <MenuItem key={sc.errorCategoryMapId} value={String(sc.errorCategoryMapId)}>
                                        {sc.categoryDescType}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Grid>

                        {/* Remaining input fields same */}
                        {/* Complainant Name */}
                        <Grid item xs={12} md={3}>
                            <TextField
                                label="Complainant Name"
                                name="complainantName"
                                value={info.complainantName || ''}
                                onChange={handleInp}
                                size="small"
                                fullWidth
                                error={!!errors.complainantName}
                                helperText={errors.complainantName}
                            />
                        </Grid>

                        {/* Address */}
                        <Grid item xs={12} md={3}>
                            <TextField
                                label="Complainant Address"
                                name="complainantAddress"
                                value={info.complainantAddress || ''}
                                onChange={handleInp}
                                size="small"
                                fullWidth
                                error={!!errors.complainantAddress}
                                helperText={errors.complainantAddress}
                            />
                        </Grid>

                        {/* Mobile */}
                        <Grid item xs={12} md={3}>
                            <TextField
                                label="Mobile Number"
                                name="contactNo"
                                value={info.contactNo || ''}
                                onChange={handleInp}
                                size="small"
                                fullWidth
                                error={!!errors.contactNo}
                                helperText={errors.contactNo}
                            />
                        </Grid>

                        {/* Email */}
                        <Grid item xs={12} md={3}>
                            <TextField
                                label="Email"
                                name="emailId"
                                value={info.emailId || ''}
                                onChange={handleInp}
                                size="small"
                                fullWidth
                                error={!!errors.emailId}
                                helperText={errors.emailId}
                            />
                        </Grid>

                        {/* Remarks */}
                        <Grid item xs={12} md={3}>
                            <TextField
                                label="Remarks"
                                name="remarks"
                                value={info.remarks || ''}
                                onChange={handleInp}
                                size="small"
                                fullWidth
                                multiline
                                rows={2}
                                error={!!errors.remarks}
                                helperText={errors.remarks}
                            />
                        </Grid>

                        {/* Uploads same */}
                        <Grid item xs={12} md={3}>
                            <Button
                                variant="outlined"
                                component="label"
                                size="small"
                                fullWidth
                            >
                                Upload Identity Card
                                <input
                                    type="file"
                                    hidden
                                    name="identityCard"
                                    accept=".jpg,.jpeg,.png,.pdf"
                                    onChange={(e) => {
                                        const file = e.target.files[0];
                                        setInfo((prev) => ({ ...prev, identityCard: file }));
                                    }}
                                />
                            </Button>
                            {info.identityCard && (
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                    {info.identityCard.name}
                                </Typography>
                            )}
                        </Grid>

                        <Grid item xs={12} md={3}>
                            <Button
                                variant="outlined"
                                component="label"
                                size="small"
                                fullWidth
                            >
                                Upload Supporting Documents
                                <input
                                    type="file"
                                    hidden
                                    multiple
                                    name="evidenceFiles"
                                    accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                                    onChange={(e) => {
                                        const files = Array.from(e.target.files);
                                        setInfo((prev) => ({ ...prev, evidenceFiles: files }));
                                    }}
                                />
                            </Button>
                            {info.evidenceFiles && info.evidenceFiles.length > 0 && (
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                    {info.evidenceFiles.length} file(s) selected
                                </Typography>
                            )}
                        </Grid>
                    </Grid>

                    {/* Buttons */}
                    <div className="col-span-2 flex gap-4 justify-end mt-2">
                        <Button
                            type="submit"
                            variant="contained"
                            color="success"
                            sx={{
                                textTransform: 'none',
                                px: 4,
                                py: 1,
                                borderRadius: 2,
                                fontWeight: 500,
                            }}
                        >
                            Submit
                        </Button>

                        <Button
                            type="button"
                            variant="contained"
                            color="error"
                            onClick={handleCancel}
                            sx={{
                                textTransform: 'none',
                                px: 4,
                                py: 1,
                                borderRadius: 2,
                                fontWeight: 500,
                            }}
                        >
                            Cancel
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
};

export default AddGrievance;
