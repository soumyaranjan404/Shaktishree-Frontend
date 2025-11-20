import apiClient from "../api/apiClient"
import { endpoints } from "../api/endpoints"

export const saveCategory = (data) => apiClient.post(endpoints.grievance.saveErrorCategory, data)
export const getAllErrorCategory = () => apiClient.get(endpoints.grievance.getErrorCategory)
export const toggleErrorCategoryStatus = (data) => apiClient.get(endpoints.grievance.statusChange, { params: { cipherText: data } })
export const getErrorCategoryByCode = (data) => apiClient.post(endpoints.grievance.editErrorCategorytype, data) 

export const saveSubCategory = (data) => apiClient.post(endpoints.grievance.saveErrorSubCategory, data)
export const getErrorSubCategory = () => apiClient.get(endpoints.grievance.getErrorSubCategory)
export const getErrorSubCategoryByCode = (data) => apiClient.get(endpoints.grievance.editErrorSubCategorytype,  { params: { cipherText: data } }) 
export const toggleErrorSubCategoryStatus = (data) => apiClient.get(endpoints.grievance.subCatstatusChange,  { params: { cipherText: data } }) 

export const getGrievanceCategory = () => apiClient.get(endpoints.grievance.getGrievanceCategory)
export const getSubCategoryByCategory = (data) => apiClient.get(endpoints.grievance.getSubCategoryByCategory,  { params: { cipherText: data } }) 
export const getGrievanceList = () => apiClient.get(endpoints.grievance.getGrievance)
export const saveGrievance =  (data) => {
  return apiClient.post(endpoints.grievance.saveGrievance, data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const viewdetailsprofileget = (encryptedData) => {
  const encodedCipherText = encodeURIComponent(encryptedData);
  return apiClient.get(`${endpoints.grievance.viewdetailsprofile}?cipherText=${encodedCipherText}`);
};

export const actionGrievanceStatus = (data) => apiClient.post(endpoints.grievance.actionGrievanceStatus,null, {
    params: { cipherText: data }
})