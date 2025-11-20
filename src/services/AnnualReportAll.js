import apiClient from "../api/apiClient";
import { endpoints } from "../api/endpoints";

export const addAnnual = (data) => {
  return apiClient.post(endpoints.annualReportApi.saveAnnualReport, data);
};

export const getAnnualRepo = () => {
  return apiClient.get(endpoints.annualReportApi.getAnnualReport);
};

export const toggleAnnualRepoprt = (data) => apiClient.post(endpoints.annualReportApi.statusAnnualReport, null, { params: { cipherText: data } })
export const updateAnnualReport = (data) => apiClient.get(endpoints.annualReportApi.editAnnualReport, {
    params: { cipherText: data }
})

export const addValuesInDynamicFields = (formData) => apiClient.post(endpoints.annualReportApi.addValuesInDynamicFields,formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      }
    }
  );

export const getDynamicFieldsValueData = () => {
  return apiClient.get(endpoints.annualReportApi.getDynamicFieldsValueData);
};