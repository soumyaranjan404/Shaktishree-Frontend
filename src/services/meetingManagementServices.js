import apiClient from "../api/apiClient";
import { endpoints } from "../api/endpoints";

export const getOptions =()=>apiClient.get(endpoints.meetingManagement.getOptions)
export const getMemberListOption =(data)=> apiClient.get(endpoints.meetingManagement.getMemberList,{params:{cipherText:data}})
export const submitMeetting =(data)=> apiClient.post(endpoints.meetingManagement.submitMeetting,data)
export const getMeetingList= ()=> apiClient.get(endpoints.meetingManagement.getMeetingList)
export const markParticipation =(data)=> apiClient.post(endpoints.meetingManagement.markParticipation,data)
export const getMeetingResources =(data)=> apiClient.get(endpoints.meetingManagement.getMeetingResources,{params:{cipherText:data}})
export const saveMeetingResources = (formData) =>
  apiClient.post(endpoints.meetingManagement.saveMeetingResources, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  export const getMemberParticipated =(data)=> apiClient.get(endpoints.meetingManagement.getMemberParticipated,{params:{cipherText:data}})

