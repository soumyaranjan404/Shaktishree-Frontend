import apiClient from "../api/apiClient";
import { endpoints } from "../api/endpoints";


export const getCounsellingType = () => {
  return apiClient.get(endpoints.counsellingType.list);
};

export const saveCounsellType = (data) => {
  return apiClient.post(endpoints.counsellingType.save, data);
};

export const editCounsellType = (data) => {
  return apiClient.get(endpoints.counsellingType.edit, {
    params: { cipherText: data }
  });
};

export const statusCounsellType = (data) => {
  return apiClient.post(endpoints.counsellingType.status, data);
};


//skill
export const saveSkill = (data) => {
  return apiClient.post(endpoints.counsellSkill.save, data);
};

export const getSkillList = () => {
  return apiClient.get(endpoints.counsellSkill.list);
};

export const editSkillList = (data) => {
  return apiClient.get(endpoints.counsellSkill.edit,{
    params: { cipherText: data }
  });
};

export const toggleSkill = (data) => {
  return apiClient.post(endpoints.counsellSkill.status, data);
};

export const checkMobileExist = (data) => {
  return apiClient.get(endpoints.counsellSkill.mobileCheck,{params: { cipherText: data }});
};

export const checkEmailExist = (data) => {
  return apiClient.get(endpoints.counsellSkill.mailCheck,{ params: { cipherText: data }});
};

export const getGenderList = () => {
  return apiClient.get(endpoints.counsellSkill.gender);
};

export const getDistrictList = () => {
  return apiClient.get(endpoints.counsellSkill.district);
};

export const saveCounsellingForm = (data) => {
  return apiClient.post(endpoints.Counsell_mentor.save_form, data);
};

export const getMentorFormList = () => {
  return apiClient.get(endpoints.Counsell_mentor.get_mentor_form_list);
};

export const getMentorById = (data) => {
  return apiClient.get(endpoints.Counsell_mentor.mentor_profile, { params: { cipherText: data }});
};

export const reviewMentor = (data) => {
  return apiClient.post(endpoints.Counsell_mentor.review_mentor,data);
};

export const viewCounsellingFile = (moduleName, filePath) => {
  return apiClient.get(
    `${endpoints.addevent.viewimage}?moduleName=${encodeURIComponent(moduleName)}&filePath=${encodeURIComponent(filePath)}`,
    { responseType: "blob" }
  );
};

export const saveCounsellorAvailability = (data) => {
  return apiClient.post(endpoints.Counsell_mentor.save_mentor_slot,data);
};

export const getCounsellorAvailability = () => {
  return apiClient.get(endpoints.Counsell_mentor.availability_list);
};

export const getDayWiseSlots = (data) => {
  return apiClient.get(endpoints.Counsell_mentor.edit_slot, { params: { cipherText: data }});
};

export const toggleAvailabilityStatus = (data) => {
  return apiClient.post(endpoints.Counsell_mentor.toggle_slot,data);
};

export const getMentorBookingList = () => {
  return apiClient.get(endpoints.Counsell_mentor.session_list);
};

export const updateSessionStatus = (data) => {
  return apiClient.post(endpoints.Counsell_mentor.session_action,data);
};

export const checkApplicationStatus = (data) => {
  return apiClient.get(endpoints.Counsell_mentor.application_status,{ params: { cipherText: data }});
};