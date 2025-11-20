import React, { useEffect, useState } from "react";
import {
  Box,
  Grid,
  Typography,
  Button,
  IconButton,
  Paper,
  Divider,
  TextField,
} from "@mui/material";
import ReusableDialog from "../../components/common/ReusableDialog";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import dayjs from "dayjs";
import { encryptPayload } from "../../crypto/encryption";
import { toast } from "react-toastify";
import {
  saveCounsellorAvailability,
  getCounsellorAvailability,
  toggleAvailabilityStatus,
  getDayWiseSlots,
} from "../../services/Counselling";
import Loader from "../../components/common/Loader";
import CardHeading from "../../components/common/CardHeading";
import ReusableDataTable from "../../components/common/ReusableDataTable";
import ActionButtons from "../../components/common/ActionButtons";

const CounsellorAvailability = () => {
  const [isLoading, setIsLoading] = useState(false);

  const daysOfWeek = [
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
    "SUNDAY",
  ];
  const [openSaveConfirm, setOpenSaveConfirm] = useState(false);
  const [openEditConfirm, setOpenEditConfirm] = useState(false);

  const [rowToEdit, setRowToEdit] = useState(null);

  const [availability, setAvailability] = useState([]);
  const [availabilityList, setAvailabilityList] = useState([]);

  const [editingDay, setEditingDay] = useState(null);

  useEffect(() => {
    resetForm();
    fetchAvailabilityList();
  }, []);

  const resetForm = () => {
    setEditingDay(null);
    setAvailability(
      daysOfWeek.map((day) => ({
        dayOfWeek: day,
        slots: [{ startTime: null, endTime: null }],
      }))
    );
  };

  const fetchAvailabilityList = async () => {
    setIsLoading(true);
    try {
      const res = await getCounsellorAvailability();
      if (res?.data?.outcome) {
        setAvailabilityList(res.data.data || []);
      } else {
        setAvailabilityList([]);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load availability.");
    } finally {
      setIsLoading(false);
    }
  };
  const hasOverlap = (slots) => {
    const parsed = slots.map((s) => ({
      start: s.startTime
        ? s.startTime.hour() * 60 + s.startTime.minute()
        : null,
      end: s.endTime ? s.endTime.hour() * 60 + s.endTime.minute() : null,
    }));

    parsed.sort((a, b) => a.start - b.start);

    for (let i = 0; i < parsed.length - 1; i++) {
      const curr = parsed[i];
      const next = parsed[i + 1];
      if (curr.end > next.start) {
        return true;
      }
    }

    return false;
  };

  const handleEdit = async (row) => {
    try {
      setEditingDay(row.availabilityDayId);
      setIsLoading(true);
      const data = encryptPayload(row.availabilityDayId);
      const res = await getDayWiseSlots(data);

      setAvailability([
        {
          availabilityDayId: row.availabilityDayId,
          dayOfWeek: row.dayOfWeek,
          meetingLink: res?.data?.data?.meetingLink || "",
          slots: res?.data?.data?.slots?.map((slot) => ({
            startTime: dayjs(slot.startTime, "HH:mm"),
            endTime: dayjs(slot.endTime, "HH:mm"),
          })) || [{ startTime: null, endTime: null }],
        },
      ]);

      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      toast.error("Failed to load slots.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggle = async (row) => {
    try {
      const data = encryptPayload({
        availabilityDayId: row.availabilityDayId,
        status: row.isActive,
      });
      setIsLoading(true);

      const res = await toggleAvailabilityStatus(data);

      if (res?.data?.outcome) {
        toast.success(res.data.message);
        fetchAvailabilityList();
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      toast.error("Failed to update status");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTimeChange = (dayIndex, slotIndex, field, value) => {
    const updated = [...availability];
    updated[dayIndex].slots[slotIndex][field] = value;
    setAvailability(updated);
  };

  const validateTime = (dayIndex, slotIndex, field, value) => {
    const updated = [...availability];
    const slot = updated[dayIndex].slots[slotIndex];
    const start = slot.startTime;
    const end = slot.endTime;
    if (!start || !end) return;
    if (dayjs(end).isBefore(dayjs(start))) {
      toast.error("End time cannot be earlier than start time!");
      updated[dayIndex].slots[slotIndex].endTime = null;
      setAvailability(updated);
    }
  };

  const handleAddSlot = (dayIndex) => {
    const updated = [...availability];
    const last = updated[dayIndex].slots.at(-1);

    if (!last.startTime || !last.endTime) {
      toast.error("Fill previous slot first");
      return;
    }
    updated[dayIndex].slots.push({ startTime: null, endTime: null });
    setAvailability(updated);
  };

  const handleRemoveSlot = (dayIndex, slotIndex) => {
    const updated = [...availability];
    updated[dayIndex].slots.splice(slotIndex, 1);
    setAvailability(updated);
  };

  const openSaveModal = () => {
    setOpenSaveConfirm(true);
  };
  const openEditModal = (row) => {
  setRowToEdit(row);
  setOpenEditConfirm(true);
};


  const handleSubmit = async () => {
    try {
      const validDays = availability.filter((d) =>
        d.slots.some((s) => s.startTime && s.endTime)
      );

      if (validDays.length === 0) {
        return toast.error("Please add at least one slot");
      }
      for (let day of validDays) {
        if (hasOverlap(day.slots)) {
          return toast.error(`Time slots overlap in ${day.dayOfWeek}`);
        }
      }
      const payload = validDays.map((d) => ({
        availabilityDayId: d.availabilityDayId || null,
        dayOfWeek: d.dayOfWeek,
        meetingLink: d.meetingLink || "",
        slots: d.slots
          .filter((s) => s.startTime && s.endTime)
          .map((s) => ({
            startTime: dayjs(s.startTime).format("HH:mm"),
            endTime: dayjs(s.endTime).format("HH:mm"),
          })),
      }));

      const cipherText = encryptPayload(JSON.stringify(payload));

      setIsLoading(true);
      const res = await saveCounsellorAvailability(cipherText);

      if (res?.data?.outcome) {
        toast.success("Saved successfully");
        resetForm();
        fetchAvailabilityList();
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      toast.error("Failed to save");
    } finally {
      setIsLoading(false);
    }
  };

  const columns = [
    {
      name: "Sl No",
      selector: (_, index) => index + 1,
      width: "180px",
      center: true,
    },
    {
      name: "Day of Week",
      selector: (row) => row.dayOfWeek,
      sortable: true,
      width: "580px",
      center: true,
    },
    {
      name: "Action",
      cell: (row) => (
        <ActionButtons
          row={row}
          onEdit={() => openEditModal(row)}
          onToggleStatus={() => handleToggle(row)}
          editDisabled={!row.isActive}
          showToggle={true}
          showEdit={true}
        />
      ),

      center: true,
    },
  ];

  return (
    <>
      {isLoading && <Loader />}

      <div className="p-3 bg-white shadow-md rounded-lg border border-gray-200 mb-4">
        <CardHeading props={"Counsellor Weekly Slot"} />

        <Paper sx={{ p: 2, borderRadius: 2, border: "1px solid #e0e0e0" }}>
          <Box sx={{ width: "100%" }}>
            <Grid container spacing={2}>
              {availability.map((day, dayIndex) => (
                <Grid item xs={12} md={6} key={dayIndex}>
                  <Box
                    mb={2}
                    p={2}
                    sx={{
                      border: "1px solid #a1caecff",
                      borderRadius: 2,
                      width: "490px",
                    }}
                  >
                    <Typography
                      sx={{
                        fontWeight: 600,
                        mb: 1,
                        textTransform: "capitalize",
                      }}
                    >
                      {day.dayOfWeek.toLowerCase()}
                    </Typography>

                    <TextField
                      label="Meeting Link"
                      value={day.meetingLink || ""}
                      onChange={(e) => {
                        const updated = [...availability];
                        updated[dayIndex].meetingLink = e.target.value;
                        setAvailability(updated);
                      }}
                      size="small"
                      fullWidth
                      sx={{ mb: 2 }}
                    />

                    {day.slots.map((slot, slotIndex) => (
                      <Grid
                        container
                        spacing={2}
                        alignItems="center"
                        key={slotIndex}
                      >
                        <Grid item xs={12} md={6}>
                          <TimePicker
                            label="Start Time"
                            ampm={false}
                            value={slot.startTime}
                            onChange={(v) => handleTimeChange(dayIndex, slotIndex, "startTime", v)}
                            onClose={() =>
                              validateTime(dayIndex, slotIndex, "endTime", availability[dayIndex].slots[slotIndex].endTime)}
                            slotProps={{ textField: { fullWidth: true, size: "small" }, }}
                          />
                        </Grid>

                        <Grid item xs={12} md={6}>
                          <TimePicker
                            label="End Time"
                            ampm={false}
                            value={slot.endTime}
                            onChange={(v) =>
                              handleTimeChange(
                                dayIndex,
                                slotIndex,
                                "endTime",
                                v
                              )
                            }
                            onAccept={(v) =>
                              validateTime(dayIndex, slotIndex, "endTime", v)
                            }
                            slotProps={{
                              textField: { fullWidth: true, size: "small" },
                            }}
                          />
                        </Grid>

                        <Grid item xs={12}>
                          <Box display="flex" gap={1}>
                            {slotIndex === 0 ? (
                              <IconButton
                                onClick={() => handleAddSlot(dayIndex)}
                              >
                                <AddIcon color="primary" />
                              </IconButton>
                            ) : (
                              <IconButton
                                color="error"
                                onClick={() =>
                                  handleRemoveSlot(dayIndex, slotIndex)
                                }
                              >
                                <RemoveIcon />
                              </IconButton>
                            )}
                          </Box>
                        </Grid>
                      </Grid>
                    ))}

                    <Divider sx={{ my: 2 }} />
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Box>

          <Box display="flex" justifyContent="center" gap={2} mt={2}>
            <Button
              variant="contained"
              color="success"
              onClick={openSaveModal}
            >
              {editingDay ? "Update" : "Submit"}
            </Button>

            <Button variant="contained" color="error" onClick={resetForm}>
              Cancel
            </Button>
          </Box>
        </Paper>
      </div>

      <div className="p-3 bg-white shadow-md rounded-lg border border-gray-200 mb-4">
        <CardHeading props={"Slot List"} />

        <ReusableDataTable data={availabilityList} columns={columns} />
      </div>
      <ReusableDialog
        open={openSaveConfirm}
        title={editingDay ? "Confirm Update" : "Confirm Save"}
        description={
          editingDay
            ? "Are you sure you want to update this?"
            : "Are you sure you want to save this?"
        }
        onClose={() => setOpenSaveConfirm(false)}
        onConfirm={() => {
          setOpenSaveConfirm(false);
          handleSubmit();
        }}
      />

      <ReusableDialog
        open={openEditConfirm}
        title="Confirm Edit"
        description="Are you sure you want to edit this?"
        onClose={() => setOpenEditConfirm(false)}
        onConfirm={() => {
          setOpenEditConfirm(false);
          handleEdit(rowToEdit);
        }}
      />

    </>

  );



};

export default CounsellorAvailability;
