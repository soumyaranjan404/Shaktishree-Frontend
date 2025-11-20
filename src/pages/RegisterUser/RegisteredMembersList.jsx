import React, { useMemo, useState } from "react";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import Pagination from "@mui/material/Pagination";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import SearchIcon from "@mui/icons-material/Search";
import CardHeading from "../../components/common/CardHeading";
import { useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";

import ReusableDataTable from "../../components/common/ReusableDataTable";
import ActionButtons from "../../components/common/ActionButtons";
import { registerMemberAll } from "../../services/RegisterService";
import Loader from "../../components/common/Loader";

const RegisteredMembersList = ({
  regMemberList: propRegMemberList = null,
  fetchMemberList: parentFetch,
}) => {
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const { data, error, refetch, isFetching } = useQuery({
    queryKey: ["registeredMembers"],
    queryFn: async () => {
      try {
        setLoading(true);
        return await registerMemberAll();
      } finally {
        setLoading(false);
      }
    },
    enabled: !propRegMemberList,
    staleTime: 0,
    cacheTime: 0,
  });

  const apiList = data?.data || data;

  const regMemberList =
    propRegMemberList ||
    (apiList?.sksMemberList
      ? apiList.sksMemberList
      : apiList?.regMemberList
      ? apiList.regMemberList.sksMemberList
      : Array.isArray(apiList)
      ? apiList
      : []);

  const registeredMembersData = useMemo(() => {
    if (!Array.isArray(regMemberList)) return [];

    return regMemberList.map((member, index) => ({
      slNo: index + 1,
      collegeName: member.collegeName,
      memberType: member.memberType,
      name: member.memberName || member.name || "",
      mobile: member.mobile || "",
      email: member.email || "",
      qualification: member.highestQualification || "",
      gender: member.gender || "",
      designation: member.designation || "",
      __raw: member,
    }));
  }, [regMemberList]);

  const handleEditClick = (row) => {
    console.log("Edit clicked for:", row);
  };

  const columns = [
    { name: "Sl. No.", cell: (row) => row.slNo, sortable: true, width: "100px" },
    { name: "College Name", cell: (row) => row.collegeName, sortable: true, wrap: true },
    { name: "Member Type", cell: (row) => row.memberType, sortable: true, wrap: true },
    { name: "Name", cell: (row) => row.name, sortable: true, wrap: true },
    { name: "Mobile", cell: (row) => row.mobile, sortable: true, wrap: true },
    { name: "Designation", cell: (row) => row.designation, sortable: true, wrap: true },
    // {
    //   name: "Action",
    //   cell: (row) => (
    //     <ActionButtons row={row.__raw} onEdit={handleEditClick} scrollToForm />
    //   ),
    //   ignoreRowClick: true,
    //   button: true,
    // },
  ];

  // SEARCH
  const filteredData = registeredMembersData.filter((item) =>
    Object.values(item).some((v) =>
      v?.toString()?.toLowerCase().includes(searchText.toLowerCase())
    )
  );

  // PAGINATION
  const paginatedData = filteredData.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  const showLoader = loading || isFetching;

  return (
    <div className="p-3 bg-white shadow-md rounded-lg border border-gray-200 overflow-x-auto">
      <Loader loading={showLoader} />

      <CardHeading props={"Registered Shaktishree Members"} />

      {/* Search Bar */}
      <div style={{ display: "flex", justifyContent: "end", marginBottom: 16 }}>
        <TextField
          size="small"
          placeholder="Search..."
          value={searchText}
          onChange={(e) => {
            setSearchText(e.target.value);
            setPage(1);
          }}
          autoComplete="off"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
          disabled={showLoader}
        />
      </div>

      {/* Table */}
      <ReusableDataTable data={paginatedData} columns={columns} />

      {/* Pagination + Rows per page */}
  <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16 }}>
    
    {/* Rows per page */}
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <Typography sx={{ fontWeight: 600, fontSize: "14px", color: "#333" }}>
        Rows per page:
      </Typography>

      <Select
        size="small"
        value={rowsPerPage}
        onChange={(e) => {
          setRowsPerPage(Number(e.target.value));
          setPage(1);
        }}
        sx={{
          width: "70px",
          height: "35px",
          borderRadius: "8px",
          backgroundColor: "#f9f9f9",
        }}
        disabled={showLoader}
      >
        <MenuItem value={10}>10</MenuItem>
        <MenuItem value={20}>20</MenuItem>
        <MenuItem value={30}>30</MenuItem>
        <MenuItem value={50}>50</MenuItem>
      </Select>
    </div>

    {/* Showing X–Y of Z + Pagination */}
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      {/* Count Info */}
      <Typography sx={{ fontSize: "14px", color: "#555" }}>
        Showing{" "}
        {filteredData.length === 0
          ? 0
          : (page - 1) * rowsPerPage + 1}
        –
        {Math.min(page * rowsPerPage, filteredData.length)}
        {" "}of{" "}
        {filteredData.length}
      </Typography>

      {/* Pagination */}
      <Pagination
        count={Math.ceil(filteredData.length / rowsPerPage)}
        page={page}
        onChange={(e, value) => setPage(value)}
        variant="outlined"
        color="primary"
        size="medium"
        disabled={showLoader}
      />
    </div>
  </div>
</div>
  );
};

export default RegisteredMembersList;
