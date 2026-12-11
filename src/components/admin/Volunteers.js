import * as React from "react";
import Layout from "../sidenav/Layout";
import Paper from "@mui/material/Paper";
import { VOLUNTEERS_LIST } from "../../endpoints";
import CircularProgress from "@mui/material/CircularProgress";
import { useState, useEffect } from "react";
import Aadhar from "../../images/aadharcard.png";
import Pancard from "../../images/pancard.webp";
import Resume from "../../images/resume.png";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import axios from "axios";
import useDocumentViewer from "./DocumentViewer";
import DashboardIcon from "@mui/icons-material/Dashboard";
import { openDashboardAs } from "./viewAs";
import { notify } from "../notify/Notify";

const columns = [
  { id: "first_name", label: "First Name", minWidth: 100 },
  { id: "last_name", label: "Last Name", minWidth: 100 },
  { id: "email", label: "Email", minWidth: 100 },
  { id: "mobile_number", label: "Mobile Number", minWidth: 100 },
  { id: "state", label: "State", minWidth: 100 },
  { id: "status", label: "Actions", minWidth: 150 },
];

export default function Volunteers() {
  const { openDoc, viewer } = useDocumentViewer();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(false)
  const [rows, setData] = useState([]);
  const [opening, setOpening] = useState(null); // code of the volunteer whose dashboard is opening

  // Admin opens this volunteer's own dashboard (read-only)
  const openAs = (row) => {
    setOpening(row.code);
    openDashboardAs({ userType: "volunteer", code: row.code }).catch((err) => {
      setOpening(null);
      notify.error(
        err?.response?.data?.error || "Could not open this volunteer's dashboard.",
        { title: "Dashboard" }
      );
    });
  };

  useEffect(() => {
    setLoading(true)
    axios.get(`${VOLUNTEERS_LIST}`).then((response) => {
      setData(response.data);
    }).catch((error) => {
      console.log(error)
    }).finally(()=> {
      setLoading(false)
    })
  }, []);

  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  return (
    <div>
      <Layout>
      {loading && (
        <div className="full-page-spinner">
          <CircularProgress color="primary" size={50} />
        </div>
      )}
        <div className="jobs"></div>
        <Paper sx={{ width: "100%", overflow: "hidden" }}>
          <TableContainer sx={{ maxHeight: 400 }}>
            <Table stickyHeader aria-label="sticky table">
              <TableHead>
                <TableRow>
                  {columns.map((column) => (
                    <TableCell
                      key={column.id}
                      style={{ minWidth: column.minWidth }}
                      sx={{ backgroundColor: "#2840b7", color: "white" }}
                    >
                      {column.label}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {rows
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((row) => (
                    <TableRow hover role="checkbox" tabIndex={-1} key={row.code || row.email}>
                      {columns.map((column) => {
                        if (column.id === "status") {
                          return (
                            <TableCell key={column.id}>
                              <div
                                style={{
                                  display: "flex",
                                  flexDirection: "row",
                                  margin: "0",
                                }}
                              >
                                {/* Tooltip for Aadhar image */}
                                <button
                                  type="button"
                                  className="ajh-text-btn"
                                  disabled={opening === row.code}
                                  onClick={() => openAs(row)}
                                >
                                  <DashboardIcon fontSize="small" /> {opening === row.code ? "Opening..." : "Dashboard"}
                                </button>
                                <button type="button" className="ajh-text-btn" onClick={() => openDoc(row.aadhaar_card, "Aadhaar Card")}>
                                    <img
                                      src={Aadhar}
                                      alt="Aadhaar card"
                                    /> Aadhar</button>

                                {/* Tooltip for Pan image */}
                                <button type="button" className="ajh-text-btn" onClick={() => openDoc(row.pan_card, "PAN Card")}>
                                    <img
                                      src={Pancard}
                                      alt="PAN card"
                                    /> Pan</button>

                                {/* Tooltip for Resume image */}
                                <button type="button" className="ajh-text-btn" onClick={() => openDoc(row.resume, "Resume")}>
                                    <img
                                      src={Resume}
                                      alt="Resume"
                                    /> Resume</button>
                              </div>
                            </TableCell>
                          );
                        }
                        return (
                          <TableCell key={column.id}>
                            {row[column.id]}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[10, 25, 100]}
            component="div"
            count={rows.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </Paper>
        {viewer}
      </Layout>
    </div>
  );
}