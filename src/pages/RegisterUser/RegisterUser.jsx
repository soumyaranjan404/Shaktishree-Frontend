// Register.jsx
import React, { useEffect, useState } from "react";
import {
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Box,
  FormHelperText,
  Typography,
} from "@mui/material";
import {
  FaPlus,
  FaMinus,
  FaListAlt,
  FaUser,
  FaBirthdayCake,
  FaMobileAlt,
  FaEnvelope,
  FaGraduationCap,
  FaVenusMars,
  FaBriefcase,
  FaHashtag,
  FaTools,
} from "react-icons/fa";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { encryptPayload } from "../../crypto/encryption";
import {
  memberListAll,
  staffDetailsAdd,
  userGenderListAll,
  userRegi,
  memberNameSend,
  adharNumberDuplichk,
  emailDuplichk,
} from "../../services/RegisterService";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { toast } from "react-toastify";
import { useQuery } from "@tanstack/react-query";
import Loader from "../../components/common/Loader";
import RegisteredMembersList from "./RegisteredMembersList"; // second component file

const selectTypeOptions = ["SHAKTISHREE-SATHI", "SHAKTISHREE-SANJOJIKA"];

const calculateAge = (date) => {
  if (!date) return 0;
  const today = dayjs();
  const birthDate = dayjs(date);
  return today.diff(birthDate, "year");
};

const schema = yup.object({
  rows: yup.array().of(
    yup.object().shape({
      memberType: yup.string().required("Select Type is required"),
      staffId: yup.string().when("memberType", {
        is: "SHAKTISHREE-SANJOJIKA",
        then: (s) => s.required("Staff selection is required"),
        otherwise: (s) => s.notRequired(),
      }),
      name: yup.string().when("memberType", {
        is: "SHAKTISHREE-SATHI",
        then: (s) =>
          s
            .matches(/^[A-Za-z0-9 ]+$/, "Special characters not allowed")
            .required("Member Name is required"),
        otherwise: (s) => s.notRequired(),
      }),
      dateOfBirth: yup
        .mixed()
        .test("valid-date", "Invalid date format", function (value) {
          if (!value) return false;
          const date = typeof value === "number" ? dayjs(value) : dayjs(value);
          return date.isValid();
        })
        .test("age-limit", "Must be 16 years or above", function (value) {
          if (!value) return false;
          const date = typeof value === "number" ? dayjs(value) : dayjs(value);
          return calculateAge(date) >= 16;
        })
        .required("DOB is required"),
      mobile: yup
        .string()
        .matches(/^[0-9]+$/, "Only numbers allowed")
        .matches(/^[6-9]/, "Mobile number must start with 6, 7, 8, or 9")
        .length(10, "Mobile number must be exactly 10 digits")
        .required("Mobile number is required"),
      email: yup.string().email("Invalid email").required("Email is required"),
      aadharNumber: yup
        .string()
        .matches(/^[0-9]+$/, "Only numbers allowed")
        .matches(/^[1-9]/, "Aadhaar number cannot start with 0")
        .length(12, "Aadhaar number must be exactly 12 digits")
        .required("Aadhaar number is required"),
      highestQualification: yup.string().required("Qualification is required"),
      genderId: yup.string().required("Gender is required"),
      designation: yup.string().required("Designation is required"),
    })
  ),
});

const initialRow = {
  shaktishreeRegistrationFormId: "",
  memberType: "",
  staffId: "",
  name: "",
  mobile: "",
  dateOfBirth: null,
  email: "",
  aadharNumber: "",
  highestQualification: "",
  genderId: "",
  designation: "",
};

const formControlStyle = {
  minWidth: 130,
  maxWidth: "100%",
  width: "100%",
};

const headerIcons = {
  "Sl. No.": "",
  "Select Type": <FaListAlt size={16} />,
  "Member Name": <FaUser size={16} />,
  "Date of Birth": <FaBirthdayCake size={16} />,
  "Mobile": <FaMobileAlt size={16} />,
  "Email": <FaEnvelope size={16} />,
  "Aadhaar": <FaHashtag size={16} />,
  "Qualification": <FaGraduationCap size={16} />,
  "Gender": <FaVenusMars size={16} />,
  "Designation": <FaBriefcase size={16} />,
  "Action": <FaTools size={16} />,
};

const RegisterUser = () => {
  const [loading, setLoading] = useState(false);
  const [emailValidationTimers, setEmailValidationTimers] = useState({});
  const [aadhaarValidationTimers, setAadhaarValidationTimers] = useState({});

  const {
    control,
    handleSubmit,
    trigger,
    formState: { errors },
    watch,
    reset,
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: { rows: [{ ...initialRow }] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "rows" });
  const watchedRows = watch("rows");

  const {
    data: memberListData = {},
    isLoading: memberListLoading,
    refetch: fetchMemberList,
    error: memberListError,
  } = useQuery({
    queryKey: ["memberList"],
    queryFn: memberListAll,
    enabled: true,
    staleTime: 0,
    cacheTime: 0,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchOnReconnect: true,
    onError: (error) => {
      if (error?.response?.status === 403) {
        toast.error("You don't have permission to access the member list");
      } else {
        toast.error("Failed to load member data");
      }
    },
  });

  const { data: genderList = [], isLoading: genderListLoading } = useQuery({
    queryKey: ["genderList"],
    queryFn: userGenderListAll,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    onError: (error) => {
      if (error?.response?.status === 403) {
        toast.error("You don't have permission to access the gender list");
      } else {
        toast.error("Failed to load gender data");
      }
    },
  });

  const staffListData = memberListData?.staffList || memberListData?.data?.staffList || [];
  const regMemberList = memberListData?.regMemberList || memberListData?.data?.regMemberList || { sksMemberList: [] };

  useEffect(() => {
    if (!memberListLoading && Array.isArray(staffListData) && staffListData.length === 0) {
      console.warn("Staff list is empty. Check API response structure.");
    }
  }, [memberListLoading, staffListData]);

  const hasDuplicateStaffSelection = watchedRows
    .filter((row) => row.memberType === "SHAKTISHREE-SANJOJIKA")
    .map((row) => row.staffId)
    .filter(Boolean).length !== new Set(
      watchedRows
        .filter((row) => row.memberType === "SHAKTISHREE-SANJOJIKA")
        .map((row) => row.staffId)
        .filter(Boolean)
    ).size;

  const handleNumericInput = (e, maxLength) => {
    let value = e.target.value.replace(/[^0-9]/g, "");
    if (value.length > maxLength) value = value.slice(0, maxLength);
    return value;
  };

  const handleMobileInput = (e) => handleNumericInput(e, 10);
  const handleAadhaarInput = (e) => handleNumericInput(e, 12);

  const handleNumericKeyPress = (e) => {
    if (
      [8, 9, 27, 13, 46, 110, 190].indexOf(e.keyCode) !== -1 ||
      (e.keyCode === 65 && e.ctrlKey === true) ||
      (e.keyCode === 67 && e.ctrlKey === true) ||
      (e.keyCode === 86 && e.ctrlKey === true) ||
      (e.keyCode === 88 && e.ctrlKey === true)
    ) {
      return;
    }
    if (
      (e.shiftKey || e.keyCode < 48 || e.keyCode > 57) &&
      (e.keyCode < 96 || e.keyCode > 105)
    ) {
      e.preventDefault();
    }
  };

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      const rows = data.rows;

      // duplicate check across rows
      for (let i = 0; i < rows.length; i++) {
        for (let j = i + 1; j < rows.length; j++) {
          const a = rows[i], b = rows[j];
          const isNameMatch = a.name && b.name && a.name === b.name;
          const isAadhaarMatch = a.aadharNumber && b.aadharNumber && a.aadharNumber === b.aadharNumber;
          const isMobileMatch = a.mobile && b.mobile && a.mobile === b.mobile;
          const isEmailMatch = a.email && b.email && a.email === b.email;
          if (isNameMatch || isAadhaarMatch || isMobileMatch || isEmailMatch) {
            const matching = [isNameMatch && "Name", isAadhaarMatch && "Aadhaar Number", isMobileMatch && "Mobile Number", isEmailMatch && "Email ID"].filter(Boolean).join(", ");
            toast.error(`Duplicate entry found: ${matching} already exists in another row. Please check rows ${i+1} and ${j+1}.`);
            setLoading(false);
            return;
          }
        }
      }

      // check against existing registered members
      const existingMembers = regMemberList?.sksMemberList || [];
      for (const row of rows) {
        for (const member of existingMembers) {
          const isNameMatch = row.name && member.memberName && row.name === member.memberName;
          const isAadhaarMatch = row.aadharNumber && member.aadharNumber && row.aadharNumber === member.aadharNumber;
          const isMobileMatch = row.mobile && member.mobile && row.mobile === member.mobile;
          const isEmailMatch = row.email && member.email && row.email === member.email;
          if (isNameMatch || isAadhaarMatch || isMobileMatch || isEmailMatch) {
            const matching = [isNameMatch && "Name", isAadhaarMatch && "Aadhaar Number", isMobileMatch && "Mobile Number", isEmailMatch && "Email ID"].filter(Boolean).join(", ");
            toast.error(`Duplicate entry found: ${matching} already exists for registered member ${member.memberName || member.staffName}.`);
            setLoading(false);
            return;
          }
        }
      }

      // uniqueness within form for each field
      const mobiles = rows.map((r) => r.mobile);
      const emails = rows.map((r) => r.email);
      const aadhaars = rows.map((r) => r.aadharNumber);
      const names = rows.filter(r => r.memberType === "SHAKTISHREE-SATHI").map(r => r.name);

      if (new Set(mobiles).size !== mobiles.length) { toast.error("Duplicate mobile numbers found in form data"); setLoading(false); return; }
      if (new Set(emails).size !== emails.length) { toast.error("Duplicate email addresses found in form data"); setLoading(false); return; }
      if (new Set(aadhaars).size !== aadhaars.length) { toast.error("Duplicate Aadhaar numbers found in form data"); setLoading(false); return; }
      if (new Set(names).size !== names.length) { toast.error("Duplicate member names found in form data"); setLoading(false); return; }

      if (hasDuplicateStaffSelection) { toast.error("Duplicate staff selection is not allowed"); setLoading(false); return; }

      const formattedRows = rows.map((row) => ({
        memberType: row.memberType || "",
        memberTypeId: row.memberType === "SHAKTISHREE-SANJOJIKA" ? row.staffId : null,
        name: row.name || "",
        mobile: row.mobile || "",
        dateOfBirth: row.dateOfBirth ? dayjs(row.dateOfBirth).valueOf() : null,
        email: row.email || "",
        aadharNumber: row.aadharNumber || "",
        highestQualification: row.highestQualification || "",
        genderId: row.genderId ? Number(row.genderId) : null,
        designation: row.designation || "",
      }));

      const payload = encryptPayload(formattedRows);
      const result = await userRegi(payload);

      if (result?.data?.outcome === true) {
        toast.success(result.message || "Registration successful!");
        reset({ rows: [{ ...initialRow }] });
        try {
          await fetchMemberList();
        } catch (error) {
          console.error("Error refreshing member list:", error);
          toast.error("Failed to refresh member list");
        }
      } else {
        toast.error(result?.message || "Registration failed");
      }
    } catch (error) {
      toast.error(error?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddRow = async () => {
    const valid = await trigger();
    if (!valid) {
      toast.error("Please fill all required fields before adding a new row");
      return;
    }
    append({ ...initialRow });
  };

  const handleRemoveRow = (index) => {
    if (fields.length > 1) remove(index);
    else toast.error("At least one row is required");
  };

  const validateMemberByStaffId = async (staffId) => {
    if (!staffId) return;
    try {
      const response = await memberNameSend(staffId);
      return response;
    } catch (error) {
      console.error("Error validating staff member:", error);
      toast.error("Failed to validate staff member");
    }
  };

  const handleBlur = async (value, index) => {
    if (value && value.length === 12) {
      setLoading(true);
      try {
        const result = await adharNumberDuplichk(value);
        if (result?.data?.isDuplicate === true) {
          toast.success("Aadhaar number is already registered");
          setValue(`rows.${index}.aadharNumber`, "");
        }
      } catch (err) {
        console.error("Error validating Aadhaar number:", err);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleBlurEmail = async (value, index) => {
    if (value) {
      setLoading(true);
      try {
        const result = await emailDuplichk(value);
        if (result?.data?.isDuplicate === true) {
          toast.success("Email is already registered");
          setValue(`rows.${index}.email`, "");
        }
      } catch (err) {
        console.error("Error validating email:", err);
      } finally {
        setLoading(false);
      }
    }
  };

  const debouncedValidateEmail = (email, index) => {
    if (emailValidationTimers[index]) clearTimeout(emailValidationTimers[index]);
    if (email) {
      const timer = setTimeout(() => {
        handleBlurEmail(email, index);
        setEmailValidationTimers((prev) => {
          const newTimers = { ...prev };
          delete newTimers[index];
          return newTimers;
        });
      }, 500);
      setEmailValidationTimers((prev) => ({ ...prev, [index]: timer }));
    }
  };

  const debouncedValidateAadhaar = (aadhaar, index) => {
    if (aadhaarValidationTimers[index]) clearTimeout(aadhaarValidationTimers[index]);
    if (aadhaar && aadhaar.length === 12) {
      const timer = setTimeout(() => {
        handleBlur(aadhaar, index);
        setAadhaarValidationTimers((prev) => {
          const newTimers = { ...prev };
          delete newTimers[index];
          return newTimers;
        });
      }, 500);
      setAadhaarValidationTimers((prev) => ({ ...prev, [index]: timer }));
    }
  };

  useEffect(() => {
    return () => {
      Object.values(emailValidationTimers).forEach((t) => t && clearTimeout(t));
      Object.values(aadhaarValidationTimers).forEach((t) => t && clearTimeout(t));
    };
  }, [emailValidationTimers, aadhaarValidationTimers]);

  const isGlobalLoading = memberListLoading || genderListLoading || loading;

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Loader loading={isGlobalLoading} />

      <div
        style={{
          borderRadius: "12px",
          padding: "20px",
          border: "1px solid #ccc",
          boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
          background: "#fff",
        }}
      >
        <Typography variant="h6" sx={{ mb: 2 }}>Registration of Shaktishree</Typography>

        <form onSubmit={handleSubmit(onSubmit)}>
          <TableContainer sx={{ overflowX: "auto", maxWidth: "100%", borderRadius: "12px", paddingBottom: "10px", userSelect: "none" }}>
            <Table size="small" sx={{ minWidth: 800, borderRadius: "12px", width: "100%", border: "1px solid #ccc" }}>
              <TableHead>
                <TableRow sx={{ backgroundColor: "#f5f5f5", borderBottom: "2px solid #b7e7faff" }}>
                  {["Sl. No.","Select Type","Member Name","Date of Birth","Mobile","Email","Aadhaar","Qualification","Gender","Designation","Action"].map((header) => (
                    <TableCell key={header} sx={{ color: "#333", fontWeight: "600", borderRight: "1px solid #b7e7faff", whiteSpace: "nowrap", paddingY: 1, fontSize: "0.9rem", textAlign: header === "Action" ? "center" : "left" }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        {headerIcons[header]}
                        {header}
                      </Box>
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {fields.map((field, index) => (
                  <TableRow key={field.id} hover sx={{ borderBottom: index !== fields.length - 1 ? "1px solid #ddd" : "none" }}>
                    <TableCell sx={{ borderRight: "1px solid #ddd", whiteSpace: "nowrap", paddingY: 1 }}>{index + 1}</TableCell>

                    {/* Select Type */}
                    <TableCell sx={{ borderRight: "1px solid #ddd", paddingY: 1 }}>
                      <Controller
                        name={`rows.${index}.memberType`}
                        control={control}
                        render={({ field: { onChange, value } }) => (
                          <FormControl size="small" sx={formControlStyle} fullWidth error={!!errors.rows?.[index]?.memberType}>
                            <InputLabel>Select Type</InputLabel>
                            <Select
                              value={value || ""}
                              label="Select Type"
                              onChange={(e) => {
                                const selectedType = e.target.value;
                                onChange(selectedType);
                                // reset current row only (preserve others)
                                const newRows = watchedRows.map((r, i) => (i === index ? { ...initialRow, memberType: selectedType } : r));
                                reset({ rows: newRows });
                              }}
                            >
                              {selectTypeOptions.map((opt) => (
                                <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                              ))}
                            </Select>
                            {errors.rows?.[index]?.memberType && <FormHelperText>{errors.rows[index].memberType.message}</FormHelperText>}
                          </FormControl>
                        )}
                      />
                    </TableCell>

                    {/* Member Name / Staff select */}
                    <TableCell sx={{ borderRight: "1px solid #ddd", paddingY: 1 }}>
                      <Controller
                        name={`rows.${index}.staffId`}
                        control={control}
                        render={({ field: { onChange, value } }) => {
                          const currentRow = watchedRows?.[index];
                          const memberType = currentRow?.memberType;

                          if (memberType === "SHAKTISHREE-SANJOJIKA") {
                            return (
                              <FormControl size="small" fullWidth error={!!errors.rows?.[index]?.staffId}>
                                <Select
                                  value={value || ""}
                                  onChange={async (e) => {
                                    const staffId = e.target.value;
                                    // duplicate selection guard
                                    const isAlreadySelected = watchedRows.filter((_, idx) => idx !== index).some(row => row.memberType === "SHAKTISHREE-SANJOJIKA" && row.staffId === staffId);
                                    if (isAlreadySelected) {
                                      toast.error("This staff member is already selected in another row");
                                      onChange("");
                                      return;
                                    }
                                    onChange(staffId || "");
                                    if (!staffId) return;

                                    try {
                                      await validateMemberByStaffId(staffId);
                                      const payloadId = encryptPayload(staffId);
                                      const details = await staffDetailsAdd(payloadId);
                                      const res = details?.data?.data;
                                      if (!res) {
                                        toast.error("Failed to fetch staff details");
                                        return;
                                      }

                                      // check duplicates with existing SATHI rows
                                      const sathiRows = watchedRows.filter(r => r.memberType === "SHAKTISHREE-SATHI");
                                      const isDuplicateWithSathi = sathiRows.some(r => r.name === (res.staffName || "") && r.aadharNumber === (res.aadhar || "") && r.mobile === (res.mobile || "") && r.email === (res.email || ""));
                                      if (isDuplicateWithSathi) {
                                        toast.error(`Staff member details match an existing SATHI member in the form.`);
                                        onChange("");
                                        return;
                                      }

                                      // check duplicates with registered members
                                      const existingMembers = regMemberList?.sksMemberList || [];
                                      const isDuplicateWithExisting = existingMembers.some(member => member.memberName === (res.staffName || "") && member.aadharNumber === (res.aadhar || "") && member.mobile === (res.mobile || "") && member.email === (res.email || ""));
                                      if (isDuplicateWithExisting) {
                                        toast.error(`Staff member details match an already registered member.`);
                                        onChange("");
                                        return;
                                      }

                                      // populate fields for this row
                                      const updatedRows = watchedRows.map((r, i) => i === index ? {
                                        ...r,
                                        staffId,
                                        name: res.staffName || "",
                                        email: res.email || "",
                                        mobile: res.mobile || "",
                                        dateOfBirth: res.dob ? dayjs(Number(res.dob)).valueOf() : res.dobString ? dayjs(res.dobString, "DD/MM/YYYY").valueOf() : null,
                                        aadharNumber: res.aadhar || "",
                                        highestQualification: res.highestQuaification || "",
                                        genderId: res.gender === "Male" ? "1" : res.gender === "Female" ? "2" : "3",
                                        designation: res.designation || "",
                                      } : r);
                                      reset({ rows: updatedRows });
                                    } catch (error) {
                                      console.error("Error fetching staff details:", error);
                                      toast.error("Failed to fetch staff details");
                                    }
                                  }}
                                  displayEmpty
                                  style={{ width: "100%" }}
                                >
                                  <MenuItem value=""><em>Select Staff Member</em></MenuItem>
                                  {memberListLoading ? (
                                    <MenuItem disabled>Loading staff members...</MenuItem>
                                  ) : Array.isArray(staffListData) && staffListData.length > 0 ? (
                                    staffListData.map((staff) => (
                                      <MenuItem key={staff.staffId} value={staff.staffId}>
                                        {staff.staffName}
                                      </MenuItem>
                                    ))
                                  ) : (
                                    <MenuItem disabled>
                                      No staff members available. {memberListError ? " Error loading data." : " Please contact administrator."}
                                    </MenuItem>
                                  )}
                                </Select>
                                {errors.rows?.[index]?.staffId && <FormHelperText error>{errors.rows[index].staffId.message}</FormHelperText>}
                              </FormControl>
                            );
                          } else if (memberType === "SHAKTISHREE-SATHI") {
                            return (
                              <Controller
                                name={`rows.${index}.name`}
                                control={control}
                                render={({ field, fieldState: { error } }) => (
                                  <TextField {...field} size="small" fullWidth error={!!error} helperText={error?.message} placeholder="Enter Member Name" />
                                )}
                              />
                            );
                          } else {
                            return <TextField size="small" fullWidth disabled placeholder="Select Member Type First" />;
                          }
                        }}
                      />
                    </TableCell>

                    {/* DOB */}
                    <TableCell sx={{ borderRight: "1px solid #ddd", paddingY: 1 }}>
                      <Controller
                        name={`rows.${index}.dateOfBirth`}
                        control={control}
                        render={({ field: { onChange, value } }) => (
                          <DatePicker
                            value={value ? (typeof value === "number" ? dayjs(value) : dayjs(value)) : null}
                            format="DD/MM/YYYY"
                            onChange={(newValue) => onChange(newValue ? newValue.valueOf() : null)}
                            maxDate={dayjs()}
                            slotProps={{
                              textField: {
                                size: "small",
                                fullWidth: false,
                                error: !!errors.rows?.[index]?.dateOfBirth,
                                helperText: errors.rows?.[index]?.dateOfBirth?.message,
                                sx: { minWidth: 100, maxWidth: 180, width: "100%", fontSize: "1rem" },
                              },
                            }}
                          />
                        )}
                      />
                    </TableCell>

                    {/* Mobile */}
                    <TableCell sx={{ borderRight: "1px solid #ddd", paddingY: 1 }}>
                      <Controller name={`rows.${index}.mobile`} control={control} render={({ field: { onChange, value } }) => (
                        <TextField
                          value={value}
                          onChange={(e) => onChange(handleMobileInput(e))}
                          onKeyDown={handleNumericKeyPress}
                          size="small"
                          fullWidth
                          placeholder="Enter 10-digit mobile"
                          inputProps={{ maxLength: 10, inputMode: "numeric", pattern: "[0-9]*" }}
                          error={!!errors.rows?.[index]?.mobile}
                          helperText={errors.rows?.[index]?.mobile?.message}
                          sx={{ fontSize: "1rem", minWidth: 200 }}
                        />
                      )} />
                    </TableCell>

                    {/* Email */}
                    <TableCell sx={{ borderRight: "1px solid #ddd", paddingY: 1 }}>
                      <Controller name={`rows.${index}.email`} control={control} render={({ field }) => (
                        <TextField
                          {...field}
                          size="small"
                          onBlur={(e) => {
                            field.onBlur(e);
                            debouncedValidateEmail(e.target.value, index);
                          }}
                          fullWidth
                          type="email"
                          error={!!errors.rows?.[index]?.email}
                          helperText={errors.rows?.[index]?.email?.message}
                          sx={{ fontSize: "1rem", minWidth: 200 }}
                        />
                      )} />
                    </TableCell>

                    {/* Aadhaar */}
                    <TableCell sx={{ borderRight: "1px solid #ddd", paddingY: 1 }}>
                      <Controller name={`rows.${index}.aadharNumber`} control={control} render={({ field: { onChange, value } }) => (
                        <TextField
                          value={value}
                          onChange={(e) => onChange(handleAadhaarInput(e))}
                          onBlur={() => debouncedValidateAadhaar(value, index)}
                          onKeyDown={handleNumericKeyPress}
                          size="small"
                          fullWidth
                          placeholder="Enter 12-digit Aadhaar"
                          inputProps={{ maxLength: 12, inputMode: "numeric", pattern: "[0-9]*" }}
                          error={!!errors.rows?.[index]?.aadharNumber}
                          helperText={errors.rows?.[index]?.aadharNumber?.message}
                          sx={{ fontSize: "1rem", minWidth: 200 }}
                        />
                      )} />
                    </TableCell>

                    {/* Qualification */}
                    <TableCell sx={{ borderRight: "1px solid #ddd", paddingY: 1 }}>
                      <Controller name={`rows.${index}.highestQualification`} control={control} render={({ field }) => (
                        <TextField {...field} size="small" fullWidth error={!!errors.rows?.[index]?.highestQualification} helperText={errors.rows?.[index]?.highestQualification?.message} sx={{ fontSize: "1rem", minWidth: 200 }} />
                      )} />
                    </TableCell>

                    {/* Gender */}
                    <TableCell sx={{ borderRight: "1px solid #ddd", paddingY: 1 }}>
                      <Controller name={`rows.${index}.genderId`} control={control} render={({ field: { onChange, value } }) => (
                        <FormControl size="small" sx={formControlStyle} fullWidth error={!!errors.rows?.[index]?.genderId}>
                          <InputLabel>Gender</InputLabel>
                          <Select value={value || ""} label="Gender" onChange={onChange} sx={{ fontSize: "1rem" }}>
                            {genderListLoading ? <MenuItem disabled>Loading...</MenuItem> : genderList?.map((opt) => <MenuItem key={opt.genderId} value={opt.genderId}>{opt.gendereName}</MenuItem>)}
                          </Select>
                          {errors.rows?.[index]?.genderId && <FormHelperText>{errors.rows[index].genderId.message}</FormHelperText>}
                        </FormControl>
                      )} />
                    </TableCell>

                    {/* Designation */}
                    <TableCell sx={{ borderRight: "1px solid #ddd", paddingY: 1 }}>
                      <Controller name={`rows.${index}.designation`} control={control} render={({ field }) => (
                        <TextField {...field} size="small" fullWidth error={!!errors.rows?.[index]?.designation} helperText={errors.rows?.[index]?.designation?.message} sx={{ fontSize: "1rem", minWidth: 200 }} />
                      )} />
                    </TableCell>

                    {/* Action */}
                    <TableCell align="center" sx={{ whiteSpace: "nowrap", paddingY: 1 }}>
                      {index === 0 ? (
                        <Button type="button" variant="contained" color="primary" size="small" onClick={handleAddRow} sx={{ minWidth: 36, padding: "6px" }} aria-label="Add Row"><FaPlus /></Button>
                      ) : (
                        <Button type="button" variant="contained" color="error" size="small" onClick={() => handleRemoveRow(index)} sx={{ minWidth: 36, padding: "6px" }} aria-label="Remove Row"><FaMinus /></Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Box sx={{ display: "flex", justifyContent: "center", gap: 2, marginTop: 3 }}>
            <Button type="submit" variant="contained" color="primary">Submit</Button>
            <Button type="button" variant="contained" color="error" onClick={() => reset({ rows: [{ ...initialRow }] })}>Cancel</Button>
          </Box>
        </form>

        {/* Registered members list component (second component) */}
        {/* <Box sx={{ mt: 4 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>Registered Shaktishree Members</Typography>
          <RegisteredMembersList
            regMemberList={regMemberList}
            fetchMemberList={fetchMemberList}
          />
        </Box> */}
      </div>
    </LocalizationProvider>
  );
};

export default RegisterUser;
