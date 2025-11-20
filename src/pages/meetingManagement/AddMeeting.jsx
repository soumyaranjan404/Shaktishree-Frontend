import { useEffect, useState } from "react";
import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import dayjs from "dayjs";
import { MdOutlineAddCircle } from "react-icons/md";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import CardHeading from "../../components/common/CardHeading";
import {
  getMemberListOption,
  getOptions,
  submitMeetting,
} from "../../services/meetingManagementServices";
import { encryptPayload } from "../../crypto/encryption";
import { toast } from "react-toastify";
import Loader from "../../components/common/Loader"; // adjust path if different

const AddMeeting = () => {
  const [formData, setFormData] = useState({
    meetingTitle: "",
    meetingDate: "",
    startTime: "",
    endTime: "",
    venue: "",
    meetingCategory: "",
    agenda: "",
    members: [
      {
        memberType: "",
        memberName: "",
        mobile: "",
        designation: "",
        memberNameList: [],
        memberId: "",
      },
    ],
  });

  const [meetingCatOptions, setMeetingCatOptions] = useState([]);
  const [meetingMemberOptions, setMeetingMemberOptions] = useState([]);
  const [isloading, setIsLoading] = useState(false);
  const [show, setShow] = useState(false);

  // validation errors
  const [validationErrors, setValidationErrors] = useState({});

  // Common input change handler
  const handleInp = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Fetch category + member type options
  const getCategoryOptions = async () => {
    try {
      const res = await getOptions();
      setMeetingCatOptions(res?.data.data.meetingCategories || []);
      setMeetingMemberOptions(res?.data.data.memberTypes || []);
    } catch (error) {
      console.error(error);
    }
  };

  // Fetch member list per selected member type
  const getMemberData = async (code, index) => {
    try {
      const res = await getMemberListOption(code);
      const memberList = res?.data?.data || [];

      const updatedMembers = [...formData.members];
      updatedMembers[index].memberNameList = memberList;
      setFormData({ ...formData, members: updatedMembers });
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getCategoryOptions();
  }, []);

  // Handle row field change
  const handleMemberChange = (e, index) => {
    const { name, value } = e.target;
    const updatedMembers = [...formData.members];
    updatedMembers[index][name] = value;

    // Auto-fill mobile & designation based on selected memberName
    if (name === "memberName") {
      const selectedMember = updatedMembers[index].memberNameList.find(
        (m) => m.name === value
      );
      if (selectedMember) {
        updatedMembers[index].mobile = selectedMember.mobile || "";
        updatedMembers[index].designation = selectedMember.designation || "";
        updatedMembers[index].memberId =
          selectedMember.id || selectedMember.memberId || "";
      }
    }

    setFormData({ ...formData, members: updatedMembers });
  };

  // Add new member row
  const handleAddRow = () => {
    setFormData({
      ...formData,
      members: [
        ...formData.members,
        {
          memberType: "",
          memberName: "",
          mobile: "",
          designation: "",
          memberNameList: [],
          memberId: "",
        },
      ],
    });
  };

  const resetMeetingForm = () => {
    setFormData({
      meetingCategory: "",
      meetingTitle: "",
      meetingDate: "",
      startTime: "",
      endTime: "",
      venue: "",
      agenda: "",
      members: [
        {
          memberType: "",
          memberName: "",
          memberNameList: [],
          mobile: "",
          designation: "",
          memberId: "",
        },
      ],
    });
    setShow(false);
    setValidationErrors({});
  };

  // Remove member row
  const handleRemoveRow = (index) => {
    const updated = [...formData.members];
    updated.splice(index, 1);
    setFormData({ ...formData, members: updated });
  };

  // ---------- VALIDATION ----------
  const validateForm = () => {
    const errors = {};

    if (!formData.meetingCategory) {
      errors.meetingCategory = "Meeting category is required";
    }
    if (!formData.meetingTitle?.trim()) {
      errors.meetingTitle = "Meeting title is required";
    }

    // meeting date required + cannot be in the past
    if (!formData.meetingDate) {
      errors.meetingDate = "Meeting date is required";
    } else {
      const meetingDate = dayjs(formData.meetingDate, "DD/MM/YYYY");
      const today = dayjs().startOf("day");
      if (!meetingDate.isValid()) {
        errors.meetingDate = "Invalid meeting date";
      } else if (meetingDate.isBefore(today)) {
        errors.meetingDate = "Meeting date cannot be before today";
      }
    }

    // start time & end time
    if (!formData.startTime) {
      errors.startTime = "Start time is required";
    }
    if (!formData.endTime) {
      errors.endTime = "End time is required";
    }

    if (formData.startTime && formData.endTime) {
      const start = dayjs(formData.startTime, "HH:mm");
      const end = dayjs(formData.endTime, "HH:mm");

      if (!end.isAfter(start)) {
        errors.endTime = "End time must be after start time";
      }
    }

    if (!formData.venue?.trim()) {
      errors.venue = "Venue is required";
    }
    if (!formData.agenda?.trim()) {
      errors.agenda = "Agenda is required";
    }

    // if member table is shown, validate at least one complete member
    if (show) {
      const hasInvalidMember = formData.members.some((m) => {
        return !m.memberType || !m.memberName || !m.mobile || !m.designation;
      });
      if (hasInvalidMember) {
        errors.members = "Please fill member type, name, mobile and designation for all rows";
      }
    }

    setValidationErrors(errors);

    if (Object.keys(errors).length > 0) {
      toast.error("Please fix the highlighted errors");
      return false;
    }
    return true;
  };

  // Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    const cleanedMembers = formData.members.map(
      ({ memberNameList, ...rest }) => rest
    );

    const payload = {
      ...formData,
      members: cleanedMembers,
    };

    try {
      const res = await submitMeetting(payload);
      if (res.data?.outcome) {
        toast.success(res.data?.message || "Meeting saved successfully");
        resetMeetingForm();
      } else {
        toast.error(res.data?.message || "Failed to save Meeting");
      }
    } catch (err) {
      toast.error(
        err?.message || "Something went wrong while saving Meeting"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {isloading && <Loader />}

      <div className="p-3 bg-white shadow-md rounded-lg border border-gray-200 mb-4">
        <CardHeading props={"Add Meeting"} />

        <form
          autoComplete="off"
          className="grid grid-cols-12 gap-3"
          onSubmit={handleSubmit}
        >
          {/* Meeting Category */}
          <div className="col-span-3">
            <FormControl
              fullWidth
              size="small"
              error={!!validationErrors.meetingCategory}
            >
              <InputLabel id="meeting-category-label">
                Meeting Category <span style={{ color: "red" }}>*</span>
              </InputLabel>
              <Select
                labelId="meeting-category-label"
                id="meeting-category"
                label={
                <>
                  Meeting Category <span style={{ color: "red" }}>*</span>
                </>
                }
                name="meetingCategory"
                value={formData.meetingCategory}
                onChange={handleInp}
              >
                {meetingCatOptions.map((i, idx) => (
                  <MenuItem value={i.valueEn} key={idx}>
                    {i.valueEn}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {validationErrors.meetingCategory && (
              <p className="text-red-500 text-xs mt-1">
                {validationErrors.meetingCategory}
              </p>
            )}
          </div>

          {/* Meeting Title */}
          <div className="col-span-3">
            <TextField
              label={
                <>
                  Meeting Title<span style={{ color: "red" }}>*</span>
                </>
              }
              name="meetingTitle"
              onChange={handleInp}
              value={formData.meetingTitle}
              size="small"
              fullWidth
              error={!!validationErrors.meetingTitle}
              helperText={validationErrors.meetingTitle}
            />
          </div>

          {/* Meeting Date */}
          <div className="col-span-3">
            <DatePicker
              label={
                <>
                  Meeting Date <span style={{ color: "red" }}>*</span>
                </>
              }
              value={
                formData.meetingDate
                  ? dayjs(formData.meetingDate, "DD/MM/YYYY")
                  : null
              }
              onChange={(newValue) => {
                const formattedDate = newValue
                  ? newValue.format("DD/MM/YYYY")
                  : "";
                setFormData({ ...formData, meetingDate: formattedDate });

                if (validationErrors.meetingDate && newValue) {
                  setValidationErrors((prev) => ({ ...prev, meetingDate: "" }));
                }
              }}
              format="DD/MM/YYYY"
              disablePast  
              slotProps={{
                textField: {
                  fullWidth: true,
                  size: "small",
                  sx: { width: "100%" },
                  error: !!validationErrors.meetingDate,
                  helperText: validationErrors.meetingDate,
                },
              }}
            />
          </div>


          {/* Start Time */}
          <div className="col-span-3">
            <TextField
              label="Start Time"
              name="startTime"
              type="time"
              size="small"
              fullWidth
              value={formData.startTime || ""}
              onChange={(e) => {
                const formattedTime = dayjs(e.target.value, "HH:mm").format(
                  "HH:mm"
                );
                setFormData({ ...formData, startTime: formattedTime });
              }}
              InputLabelProps={{ shrink: true }}
              error={!!validationErrors.startTime}
              helperText={validationErrors.startTime}
            />
          </div>

          {/* End Time */}
          <div className="col-span-3">
            <TextField
              label="End Time"
              name="endTime"
              type="time"
              size="small"
              fullWidth
              value={formData.endTime || ""}
              onChange={(e) => {
                const formattedTime = dayjs(e.target.value, "HH:mm").format(
                  "HH:mm"
                );
                setFormData({ ...formData, endTime: formattedTime });
              }}
              InputLabelProps={{ shrink: true }}
              error={!!validationErrors.endTime}
              helperText={validationErrors.endTime}
            />
          </div>

          {/* Venue */}
          <div className="col-span-3">
            <TextField
              label="Venue"
              name="venue"
              value={formData.venue}
              onChange={handleInp}
              size="small"
              fullWidth
              error={!!validationErrors.venue}
              helperText={validationErrors.venue}
            />
          </div>

          {/* Agenda */}
          <div className="col-span-6">
            <TextField
              label="Agenda"
              name="agenda"
              value={formData.agenda}
              onChange={handleInp}
              size="small"
              fullWidth
              multiline
              minRows={2}
              error={!!validationErrors.agenda}
              helperText={validationErrors.agenda}
            />
          </div>

          <div className="col-span-12 flex justify-center">
            <Button
              type="button"
              variant="contained"
              color="primary"
              onClick={() => setShow(true)}
            >
              Add Members
            </Button>
          </div>

          {show && (
            <>
              <div className="col-span-12 mt-4">
                <table className="table-fixed w-full border border-slate-300">
                  <thead className="bg-slate-100">
                    <tr>
                      {[
                        "Member Type",
                        "Member Name",
                        "Mobile",
                        "Designation",
                        "",
                      ].map((header, i) => (
                        <td
                          key={i}
                          className="w-[150px] text-sm text-center font-semibold px-4 py-1 border-r border-slate-300"
                        >
                          {header === "" ? (
                            <button type="button" onClick={handleAddRow}>
                              <MdOutlineAddCircle className="inline text-green-600 text-xl" />
                            </button>
                          ) : (
                            header
                          )}
                        </td>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {formData.members.map((member, index) => (
                      <tr key={index} className="border-b border-slate-200">
                        {/* Member Type */}
                        <td className="border-r border-slate-200 px-2 py-1">
                          <FormControl fullWidth size="small">
                            <Select
                              name="memberType"
                              value={member.memberType}
                              onChange={(e) => {
                                handleMemberChange(e, index);
                                const selected = meetingMemberOptions.find(
                                  (opt) => opt.valueEn === e.target.value
                                );
                                if (selected?.valueCode) {
                                  getMemberData(
                                    encryptPayload(selected.valueCode),
                                    index
                                  );
                                }
                              }}
                            >
                              {meetingMemberOptions.map((i, idx) => (
                                <MenuItem value={i.valueEn} key={idx}>
                                  {i.valueEn}
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                        </td>

                        {/* Member Name */}
                        <td className="border-r border-slate-200 px-2 py-1">
                          <FormControl fullWidth size="small">
                            <Select
                              name="memberName"
                              value={member.memberName}
                              onChange={(e) => handleMemberChange(e, index)}
                            >
                              {member.memberNameList?.map((i, idx) => (
                                <MenuItem value={i.name} key={idx}>
                                  {i.name}
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                        </td>

                        {/* Mobile */}
                        <td className="border-r border-slate-200 px-2 py-1">
                          <TextField
                            name="mobile"
                            value={member.mobile}
                            onChange={(e) => handleMemberChange(e, index)}
                            size="small"
                            fullWidth
                          />
                        </td>

                        {/* Designation */}
                        <td className="border-r border-slate-200 px-2 py-1">
                          <TextField
                            name="designation"
                            value={member.designation}
                            onChange={(e) => handleMemberChange(e, index)}
                            size="small"
                            fullWidth
                          />
                        </td>

                        {/* Remove Button */}
                        <td className="text-center">
                          {formData.members.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveRow(index)}
                              className="text-red-500 text-sm"
                            >
                              ❌
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {validationErrors.members && (
                  <p className="text-red-500 text-xs mt-1">
                    {validationErrors.members}
                  </p>
                )}
              </div>

              <div className="col-span-12 flex justify-center mt-4 gap-2">
                <Button variant="contained" color="success" type="submit">
                  Submit
                </Button>
                <Button
                  type="button"
                  variant="contained"
                  color="error"
                  onClick={resetMeetingForm}
                >
                  Cancel
                </Button>
              </div>
            </>
          )}
        </form>
      </div>
    </>
  );
};

export default AddMeeting;
