import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Paper,
  TextField,
  MenuItem,
  Select,
  OutlinedInput,
  Checkbox,
  ListItemText,
  FormControl,
  InputLabel,
  FormHelperText,
  Button,
  Typography,
  Chip,
  Tooltip,
  IconButton,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import Header from "../cms/LandingComponent/header/Header";
import ReusableDialog from "../../components/common/ReusableDialog";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import dayjs from "dayjs";
import { toast } from "react-toastify";

import { encryptPayload } from "../../crypto/encryption";

import {
  getCounsellingType,
  getSkillList,
  saveCounsellingForm,
  checkEmailExist,
  checkMobileExist,
  getGenderList,
  getDistrictList,
} from "../../services/Counselling";

import Loader from "../../components/common/Loader";
import CardHeading from "../../components/common/CardHeading";

const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isTenDigitMobile = (v) => /^\d{10}$/.test(v);
const isAadhaarValid = (v) => /^\d{12}$/.test(v);
const isPastOrToday = (d) => !dayjs(d).isAfter(dayjs(), "day");


const allowOnlyNumbers = (e) => {
  const key = e.key;
  if (["Backspace", "Delete", "Tab", "Escape", "Enter"].includes(key)) return;
  if (key.includes("Arrow")) return;
  if (!/[0-9]/.test(key)) e.preventDefault();
};

const handlePasteNumbersOnly = (e) => {
  const text = (e.clipboardData || window.clipboardData).getData("text");
  if (!/^\d+$/.test(text)) e.preventDefault();
};

const CounsellForm = () => {
  const navigate = useNavigate();
  const [counsellingTypes, setCounsellingTypes] = useState([]);
  const [skills, setSkills] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [genders, setGenders] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [openConfirm, setOpenConfirm] = useState(false);

  const [form, setForm] = useState({
    counsellTypeId: "",
    skillIds: [],
    firstName: "",
    lastName: "",
    genderId: "",
    districtId: "",
    email: "",
    mobile: "",
    bio: "",
    dob: null,
    qualification: "",
    yearOfExperience: "",
    aadhaarNumber: "",
    address: "",
  });


  const [profileImage, setProfileImage] = useState(null);
  const [aadhaarImage, setAadhaarImage] = useState(null);
  const [otherDocuments, setOtherDocuments] = useState([{ name: "", file: null }]);

  const [errors, setErrors] = useState({});
  const [emailStatus, setEmailStatus] = useState("idle");
  const [mobileStatus, setMobileStatus] = useState("idle");

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      try {
        const [typeRes, skillRes, genderRes, districtRes] = await Promise.all([
          getCounsellingType(),
          getSkillList(),
          getGenderList(),
          getDistrictList(),
        ]);
        setCounsellingTypes(typeRes?.data?.data?.data || []);
        const allSkills =
          skillRes?.data?.data?.skillList ||
          skillRes?.data?.data ||
          skillRes?.data ||
          [];
        setSkills(Array.isArray(allSkills) ? allSkills : []);
        setGenders(genderRes?.data?.data || []);
        setDistricts(districtRes?.data?.data?.districtList || []);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load dropdown data");
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const openConfirmModal = () => {
    setOpenConfirm(true);
  }


  const filteredSkills = useMemo(() => {
    if (!form.counsellTypeId) return [];
    const typeIdNum = Number(form.counsellTypeId);
    return (skills || []).filter(
      (s) => s?.counsellingType?.counsellTypeId === typeIdNum
    );
  }, [form.counsellTypeId, skills]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    setErrors((p) => ({ ...p, [name]: false }));

    if (name === "email") setEmailStatus("idle");
    if (name === "mobile") setMobileStatus("idle");
    if (name === "counsellTypeId") setForm((p) => ({ ...p, skillIds: [] }));
  };

  const handleEmailBlur = async () => {
    const email = (form.email || "").trim();
    if (!email) return;
    if (!isValidEmail(email)) {
      setErrors((p) => ({ ...p, email: true }));
      setEmailStatus("idle");
      return;
    }
    try {
      setEmailStatus("checking");
      const cipherText = encryptPayload(email);
      const res = await checkEmailExist(cipherText);
      const exists = !!res?.data?.data;
      setEmailStatus(exists ? "exists" : "ok");
    } catch (err) {
      console.error(err);
      setEmailStatus("error");
    }
  };

  const handleMobileBlur = async () => {
    const mobile = (form.mobile || "").trim();
    if (!mobile) return;
    if (!isTenDigitMobile(mobile)) {
      setErrors((p) => ({ ...p, mobile: true }));
      setMobileStatus("idle");
      return;
    }
    try {
      setMobileStatus("checking");
      const cipherText = encryptPayload(mobile);
      const res = await checkMobileExist(cipherText);
      const exists = !!res?.data?.data;
      setMobileStatus(exists ? "exists" : "ok");
    } catch (err) {
      console.error(err);
      setMobileStatus("error");
    }
  };

  const onPickProfile = (e) => {
    const f = e.target.files?.[0];
    if (f) setProfileImage(f);
    setErrors((p) => ({ ...p, profileImage: false }));
  };
  const onPickAadhaarImage = (e) => {
    const f = e.target.files?.[0];
    if (f) setAadhaarImage(f);
    setErrors((p) => ({ ...p, aadhaarImage: false }));
  };

  const addOtherDocumentRow = () => {
    setOtherDocuments((p) => [...p, { name: "", file: null }]);
  };
  const removeOtherDocumentRow = (index) => {
    setOtherDocuments((p) => p.filter((_, i) => i !== index));
  };
  const handleOtherDocName = (index, value) => {
    setOtherDocuments((p) => {
      const c = [...p];
      c[index].name = value;
      return c;
    });
  };
  const handleOtherDocFile = (index, file) => {
    setOtherDocuments((p) => {
      const c = [...p];
      c[index].file = file;
      return c;
    });
  };
  const clearOtherDocFile = (index) => {
    setOtherDocuments((p) => {
      const c = [...p];
      c[index].file = null;
      return c;
    });
  };

  const baseValid =
    form.counsellTypeId &&
    form.skillIds.length > 0 &&
    form.firstName.trim() &&
    form.genderId &&
    form.districtId &&
    form.qualification.trim() &&
    form.yearOfExperience.trim() &&
    form.dob &&
    form.qualification &&
    isPastOrToday(form.dob) &&
    isValidEmail(form.email) &&
    isTenDigitMobile(form.mobile) &&
    !!profileImage &&
    !!aadhaarImage &&
    isAadhaarValid(form.aadhaarNumber) &&
    form.address.trim();

  const asyncChecksPass = emailStatus === "ok" && mobileStatus === "ok";
  const disableSubmit = !(baseValid && asyncChecksPass);

  const submitTooltip = useMemo(() => {
    if (!baseValid) return "Please complete all required fields before submitting";
    if (!isAadhaarValid(form.aadhaarNumber)) return "Enter valid 12-digit Aadhaar number";
    if (emailStatus !== "ok")
      return emailStatus === "exists" ? "Email already registered" : "Please validate your email";
    if (mobileStatus !== "ok")
      return mobileStatus === "exists" ? "Mobile already registered" : "Please validate your mobile";
    return "";
  }, [baseValid, emailStatus, mobileStatus, form.aadhaarNumber]);

  const handleSubmit = async () => {

    const newErr = {};
    if (!form.counsellTypeId) newErr.counsellTypeId = true;
    if (!form.firstName.trim()) newErr.firstName = true;
    if (!form.dob || !isPastOrToday(form.dob)) newErr.dob = true;
    if (!isValidEmail(form.email)) newErr.email = true;
    if (!isTenDigitMobile(form.mobile)) newErr.mobile = true;
    if (!profileImage) newErr.profileImage = true;
    if (!aadhaarImage) newErr.aadhaarImage = true;
    if (!isAadhaarValid(form.aadhaarNumber)) newErr.aadhaarNumber = true;
    if (form.skillIds.length === 0) newErr.skillIds = true;
    if (!form.address.trim()) newErr.address = true;
    if (!form.lastName.trim()) newErr.lastName = true;
    if (!form.districtId) newErr.districtId = true;
    if (!form.genderId) newErr.genderId = true;
    if (!form.qualification?.trim()) newErr.qualification = true;
    if (!form.yearOfExperience?.trim()) newErr.yearOfExperience = true;

    setErrors(newErr);
    if (Object.keys(newErr).length > 0) {
      toast.error("Fix the highlighted fields");
      return;
    }
    if (emailStatus !== "ok" || mobileStatus !== "ok") {
      toast.error("Please pass email and mobile checks");
      return;
    }

    setIsLoading(true);

    try {
      const fd = new FormData();

      fd.append("mentorId", "");
      fd.append("districtId", form.districtId || "");
      fd.append("mentorCode", "");
      fd.append("firstName", form.firstName.trim());
      fd.append("lastName", form.lastName.trim());
      fd.append("genderId", form.genderId || "");
      fd.append("email", form.email.trim());
      fd.append("mobile", form.mobile.trim());
      fd.append("bio", form.bio || "");
      fd.append("dob", form.dob ? dayjs(form.dob).format("DD/MM/YYYY") : "");
      fd.append("yearOfExperience", form.yearOfExperience || "");
      fd.append("address", form.address.trim());
      fd.append("aadhaarNumber", form.aadhaarNumber.trim());
      fd.append("qualification", form.qualification.trim());

      form.skillIds.forEach((id, index) => {
        fd.append(`skillIds[${index}]`, id);
      });

      fd.append("aadhaarImage", aadhaarImage);
      fd.append("profileImagePath", profileImage);

      otherDocuments.forEach((d, index) => {
        fd.append(`docDto[${index}].fieldName`, d.name || "");
        if (d.file) {
          fd.append(`docDto[${index}].fieldPath`, d.file);
        }
      });

      const res = await saveCounsellingForm(fd);

      if (res?.data?.outcome) {
        toast.success("Submitted successfully");

        setForm({
          counsellTypeId: "",
          skillIds: [],
          firstName: "",
          lastName: "",
          genderId: "",
          districtId: "",
          email: "",
          mobile: "",
          bio: "",
          dob: null,
          qualification: "",
          yearOfExperience: "",
          aadhaarNumber: "",
          address: "",
        });
        setProfileImage(null);
        setAadhaarImage(null);
        setOtherDocuments([{ name: "", file: null }]);
        setEmailStatus("idle");
        setMobileStatus("idle");
        setErrors({});
      } else {
        toast.error(res?.data?.message || "Submission failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error submitting form");
    } finally {
      setIsLoading(false);
    }
  };


  const StatusChip = ({ status }) => {
    if (status === "checking")
      return <Chip size="small" icon={<HourglassEmptyIcon />} label="Checking..." variant="outlined" />;
    if (status === "ok")
      return <Chip size="small" color="success" icon={<CheckCircleIcon />} label="Available" />;
    if (status === "exists")
      return <Chip size="small" color="error" icon={<ErrorIcon />} label="Already exists" />;
    if (status === "error")
      return <Chip size="small" color="warning" icon={<ErrorIcon />} label="Error" variant="outlined" />;
    return null;
  };

  return (
    <>
      <Header />
      {isLoading && <Loader />}

      <Box component={Paper} className="p-6 mx-auto my-6 max-w-6xl rounded-lg">
        <CardHeading props="Counsellor Registration" />
        <Typography className="text-gray-600 mb-4">
          Fill in your details below. Fields marked with <span className="text-red-500">*</span> are required.
        </Typography>

        <form noValidate>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <TextField
                select
                fullWidth
                label={<><span>Counselling Type</span> <span className="text-red-500">*</span></>}
                name="counsellTypeId"
                value={form.counsellTypeId}
                onChange={handleChange}
                size="small"
                error={!!errors.counsellTypeId}
                helperText={errors.counsellTypeId ? "Required" : ""}
              >
                <MenuItem value="">-- Select Type --</MenuItem>
                {(counsellingTypes || []).map((t) => (
                  <MenuItem key={t.counsellTypeId} value={t.counsellTypeId}>
                    {t.counsellTypeName}
                  </MenuItem>
                ))}
              </TextField>
            </div>

            <div>
              <FormControl fullWidth size="small" error={!!errors.skillIds}>
                <InputLabel>Skills<span className="text-red-500">*</span></InputLabel>
                <Select
                  multiple
                  value={form.skillIds}
                  onChange={(e) => setForm((p) => ({ ...p, skillIds: e.target.value }))}
                  input={<OutlinedInput label="Skills *" />}
                  renderValue={(selected) =>
                    filteredSkills
                      .filter((s) => selected.includes(s.skillId))
                      .map((s) => s.skillName)
                      .join(", ")
                  }
                  disabled={!form.counsellTypeId}
                >
                  {filteredSkills.length === 0 && (
                    <MenuItem disabled>
                      {form.counsellTypeId ? "No skills available for this type" : "Select counselling type first"}
                    </MenuItem>
                  )}
                  {filteredSkills.map((skill) => (
                    <MenuItem key={skill.skillId} value={skill.skillId}>
                      <Checkbox checked={form.skillIds.includes(skill.skillId)} />
                      <ListItemText primary={skill.skillName} />
                    </MenuItem>
                  ))}
                </Select>
                {errors.skillIds && <FormHelperText>At least one skill is required</FormHelperText>}
              </FormControl>
            </div>

            <div>
              <TextField
                fullWidth
                label={<><span>First Name</span> <span className="text-red-500">*</span></>}
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                size="small"
                error={!!errors.firstName}
                helperText={errors.firstName ? "Required" : ""}
              />
            </div>

            <div>
              <TextField fullWidth
                label={<><span>Last Name</span> <span className="text-red-500">*</span></>}
                name="lastName" value={form.lastName} onChange={handleChange} size="small" />
            </div>

            <div>
              <TextField select fullWidth
                label={<><span>District</span> <span className="text-red-500">*</span></>}
                name="districtId" value={form.districtId} onChange={handleChange} size="small">
                <MenuItem value="">-- Select District --</MenuItem>
                {(districts || []).map((g) => (
                  <MenuItem key={g.districtId} value={g.districtId}>
                    {g.districtName}
                  </MenuItem>
                ))}
              </TextField>
            </div>

            <div>
              <TextField select fullWidth
                label={<><span>Gender</span> <span className="text-red-500">*</span></>}
                name="genderId" value={form.genderId} onChange={handleChange} size="small">
                <MenuItem value="">-- Select Gender --</MenuItem>
                {(genders || []).map((g) => (
                  <MenuItem key={g.id} value={g.id}>
                    {g.name}
                  </MenuItem>
                ))}
              </TextField>
            </div>

            <div>
              <DatePicker
                label={<><span>Date of Birth</span> <span className="text-red-500">*</span></>}
                value={form.dob}
                onChange={(nv) => {
                  setForm((p) => ({ ...p, dob: nv }));
                  setErrors((p) => ({ ...p, dob: !nv || !isPastOrToday(nv) }));
                }}
                format="DD/MM/YYYY"
                slotProps={{
                  textField: {
                    fullWidth: true,
                    size: "small",
                    error: !!errors.dob,
                    helperText: errors.dob ? "cannot be empty or future date" : "",
                  },
                }}
              />
            </div>

            <div>
              <Box className="flex items-start gap-2">
                <div className="flex-1">
                  <TextField
                    fullWidth
                    label={<><span>Email</span> <span className="text-red-500">*</span></>}
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    onBlur={handleEmailBlur}
                    size="small"
                    error={!!errors.email || emailStatus === "exists"}
                  />
                  <div className="h-4">
                    <Typography variant="caption" color="error">
                      {errors.email ? "Enter a valid email" : emailStatus === "exists" ? "Already registered" : ""}
                    </Typography>
                  </div>
                </div>
                <div className="min-w-[90px]">
                  <StatusChip status={emailStatus} />
                </div>
              </Box>
            </div>

            <div>
              <Box className="flex items-start gap-2">
                <div className="flex-1">
                  <TextField
                    fullWidth
                    label={<><span>Mobile</span> <span className="text-red-500">*</span></>}
                    name="mobile"
                    value={form.mobile}
                    onChange={handleChange}
                    onBlur={handleMobileBlur}
                    size="small"
                    inputProps={{ maxLength: 10 }}
                    onKeyDown={allowOnlyNumbers}
                    onPaste={handlePasteNumbersOnly}
                    error={!!errors.mobile || mobileStatus === "exists"}
                  />
                  <div className="h-4">
                    <Typography variant="caption" color="error">
                      {errors.mobile ? "Enter 10-digit number" : mobileStatus === "exists" ? "Already registered" : ""}
                    </Typography>
                  </div>
                </div>
                <div className="min-w-[90px]">
                  <StatusChip status={mobileStatus} />
                </div>
              </Box>
            </div>

            <div>
              <TextField
                fullWidth
                label={<><span>Highest Qualification</span> <span className="text-red-500">*</span></>}
                name="qualification"
                value={form.qualification}
                onChange={handleChange}
                size="small"
                inputProps={{ min: 0 }}
              />
            </div>
            <div>
              <TextField
                fullWidth
                type="number"
                label={<><span>Experience in current field(Year)</span> <span className="text-red-500">*</span></>}
                name="yearOfExperience"
                value={form.yearOfExperience}
                onChange={handleChange}
                size="small"
                inputProps={{ min: 0 }}
              />
            </div>

            <div>
              <TextField
                fullWidth
                label={<><span>Aadhaar Number</span> <span className="text-red-500">*</span></>}
                name="aadhaarNumber"
                value={form.aadhaarNumber}
                onChange={handleChange}
                onKeyDown={allowOnlyNumbers}
                onPaste={handlePasteNumbersOnly}
                size="small"
                inputProps={{ maxLength: 12 }}
                error={!!errors.aadhaarNumber}
                helperText={errors.aadhaarNumber ? "Enter 12-digit Aadhaar number" : ""}
              />
            </div>

            <div>
              <Button
                variant="outlined"
                component="label"
                startIcon={<CloudUploadIcon />}
                sx={{
                  width: "100%",
                  height: 42,
                  borderWidth: 2,
                  borderStyle: "dashed",
                  borderColor: errors.aadhaarImage ? "#d32f2f" : "divider",
                }}
              >
                {aadhaarImage ? aadhaarImage.name : "Upload Aadhaar Image *"}
                <input type="file" hidden accept="image/*" onChange={onPickAadhaarImage} />
              </Button>
              {errors.aadhaarImage && <Typography variant="caption" color="error">Required</Typography>}
            </div>

            <div>
              <Button
                variant="outlined"
                component="label"
                startIcon={<CloudUploadIcon />}
                sx={{
                  width: "100%",
                  height: 42,
                  borderWidth: 2,
                  borderStyle: "dashed",
                  borderColor: errors.profileImage ? "#d32f2f" : "divider",
                }}
              >
                {profileImage ? profileImage.name : "Upload Profile Picture *"}
                <input type="file" hidden accept="image/*" onChange={onPickProfile} />
              </Button>
              {errors.profileImage && <Typography variant="caption" color="error">Required</Typography>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start p-0 mt-4">
            <div className="md:col-span-6">
              <TextField
                fullWidth
                multiline
                rows={3}
                label={<><span>Address</span> <span className="text-red-500">*</span></>}
                name="address"
                value={form.address}
                onChange={handleChange}
                size="small"
                error={!!errors.address}
                helperText={errors.address ? "Required" : ""}
              />
            </div>

            <div className="md:col-span-6">
              <TextField fullWidth multiline rows={3} label="Short Bio" name="bio" value={form.bio} onChange={handleChange} size="small" />
            </div>
          </div>

          <div className="mt-6">
            <Typography variant="h6" className="mb-3">Educational / Other Certificates</Typography>

            {otherDocuments.map((d, idx) => (
              <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center p-3">
                <div className="md:col-span-5">
                  <TextField fullWidth size="small" label="Document Name" value={d.name} onChange={(e) => handleOtherDocName(idx, e.target.value)} />
                </div>

                <div className="md:col-span-5 flex items-center gap-2">
                  <Button
                    variant="outlined"
                    component="label"
                    startIcon={<CloudUploadIcon />}
                    sx={{ width: "100%", height: 42, borderStyle: "dashed" }}
                  >
                    {d.file ? d.file.name : "Upload Document"}
                    <input hidden type="file" accept="application/pdf,image/*" onChange={(e) => handleOtherDocFile(idx, e.target.files?.[0])} />
                  </Button>

                  {d.file && (
                    <Tooltip title="Remove file">
                      <IconButton size="small" onClick={() => clearOtherDocFile(idx)} aria-label="clear-file">
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                </div>

                <div className="md:col-span-1 flex justify-end">
                  <IconButton color="error" onClick={() => removeOtherDocumentRow(idx)} disabled={otherDocuments.length === 1} aria-label="remove" size="large">
                    <DeleteIcon />
                  </IconButton>
                </div>
              </div>
            ))}

            <div className="ml-3">
              <Button variant="outlined" startIcon={<AddIcon />} onClick={addOtherDocumentRow} size="small">
                Add More Document
              </Button>
            </div>
          </div>

          <div className="mt-6 flex justify-center gap-4">
            <Tooltip
              title={disableSubmit ? submitTooltip : ""}
              placement="top"
              arrow
              disableHoverListener={!disableSubmit}
            >
              <span className="inline-block w-20">
                <Button
                  onClick={openConfirmModal}
                  variant="contained"
                  color="success"
                  disabled={disableSubmit}
                  fullWidth
                >
                  Submit
                </Button>
              </span>
            </Tooltip>

            <span className="inline-block w-20">
              <Button
                variant="contained"
                color="warning"
                fullWidth
                onClick={() => navigate("/login")}
              >
                Back
              </Button>
            </span>
          </div>

        </form>
      </Box>
      <ReusableDialog
        open={openConfirm}
        title="Confirm Submit"
        description="Are you sure you want to submit the form?"
        onClose={() => setOpenConfirm(false)}
        onConfirm={() => {
          setOpenConfirm(false);
          handleSubmit();
        }}
      />
    </>
  );
};

export default CounsellForm;
