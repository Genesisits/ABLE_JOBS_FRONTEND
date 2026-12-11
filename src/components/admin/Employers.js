import React, { useEffect, useState } from "react";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  Button,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import CorporateFareIcon from "@mui/icons-material/CorporateFare";
import EmailIcon from "@mui/icons-material/Email";
import LanguageIcon from "@mui/icons-material/Language";
import WorkIcon from "@mui/icons-material/Work";
import PlaceIcon from "@mui/icons-material/Place";
import GroupsIcon from "@mui/icons-material/Groups";
import PhoneIcon from "@mui/icons-material/Phone";
import PersonIcon from "@mui/icons-material/Person";
import BadgeIcon from "@mui/icons-material/Badge";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import InstagramIcon from "@mui/icons-material/Instagram";
import FacebookIcon from "@mui/icons-material/Facebook";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import axios from "axios";
import useDocumentViewer from "./DocumentViewer";
import Layout from "../sidenav/Layout";
import { EMPLOYERS_LIST, JOBS_LIST_BASED_ON_EMPLOYER } from "../../endpoints";
import OnboardCandidates from "./OnboardCandidates";
import { openDashboardAs } from "./viewAs";
import "./adminemployers.css";
import { notify } from "../notify/Notify";

// X (Twitter) logo - the icon pack may not include it, so it is drawn here
const XLogo = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

// Every detail we hold about an employer, in the order shown on the card.
// kind: strong (big bold text) | status (green/amber pill) | link | text
const detailRows = (e) => [
  { label: "Company Name", value: e.company_name, kind: "strong" },
  { label: "Employer Code", value: e.code, kind: "strong" },
  { label: "Status", value: e.is_active ? "Active" : "Pending", kind: "status", active: !!e.is_active },
  { label: "Company Email", value: e.email, Icon: EmailIcon },
  { label: "Website", value: e.company_website, kind: "link", Icon: LanguageIcon },
  { label: "Industry", value: e.industry, Icon: WorkIcon },
  { label: "Location", value: e.location, Icon: PlaceIcon },
  { label: "Company Size", value: e.company_size, Icon: GroupsIcon },
  { label: "Phone", value: e.company_contact, Icon: PhoneIcon },
  { label: "HR Name", value: `${e.head_first_name || ""} ${e.head_last_name || ""}`.trim(), Icon: PersonIcon },
  { label: "HR Email", value: e.head_email, Icon: EmailIcon },
  { label: "HR Contact", value: e.head_contact, Icon: PhoneIcon },
  { label: "HR Designation", value: e.head_designation, Icon: BadgeIcon },
  { label: "LinkedIn", value: e.linkedinlink, kind: "link", Icon: LinkedInIcon, tone: "emp-ic-linkedin" },
  { label: "Instagram", value: e.instalink, kind: "link", Icon: InstagramIcon, tone: "emp-ic-instagram" },
  { label: "X (Twitter)", value: e.xlink, kind: "link", Icon: XLogo, tone: "emp-ic-x" },
  { label: "Facebook", value: e.fblink, kind: "link", Icon: FacebookIcon, tone: "emp-ic-facebook" },
  { label: "Last Login", value: e.last_login ? new Date(e.last_login).toLocaleString() : "", Icon: CalendarMonthIcon },
];

// one cell of the details card
const DetailCell = ({ label, value, kind, Icon, tone, active }) => (
  <div className={`emp-cell${kind === "strong" ? " emp-cell-strong" : ""}`}>
    <div className="emp-cell-label">{label}</div>
    <div className="emp-cell-value">
      {kind === "status" ? (
        <span className={`emp-status ${active ? "emp-status-active" : "emp-status-pending"}`}>
          {active ? <CheckCircleIcon className="emp-status-icon" /> : <HourglassEmptyIcon className="emp-status-icon" />}
          {value}
        </span>
      ) : (
        <>
          {Icon && <Icon className={`emp-ic ${tone || ""}`} />}
          {!value ? (
            <span className="emp-empty">—</span>
          ) : kind === "link" ? (
            <a className="emp-link" href={asHref(value)} target="_blank" rel="noopener noreferrer">{value}</a>
          ) : (
            <span>{value}</span>
          )}
        </>
      )}
    </div>
  </div>
);

const asHref = (v) => (/^https?:\/\//i.test(v) ? v : `https://${v}`);

export default function Employers() {
  const [expanded, setExpanded] = useState(null);
  const [employersData, setEmployersData] = useState([]);
  const [selectedEmployerDetails, setSelectedEmployerDetails] = useState({});
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const { openDoc, viewer } = useDocumentViewer();
  const [employerPage, setEmployerPage] = useState(0);
  const [employerRowsPerPage, setEmployerRowsPerPage] = useState(5);
  const [opening, setOpening] = useState(null); // code of the employer whose dashboard is opening

  // Admin opens this employer's own dashboard
  const openEmployerDashboard = (employer) => {
    setOpening(employer.code);
    openDashboardAs({ userType: "employer", code: employer.code }).catch((err) => {
      setOpening(null);
      notify.error(
        err?.response?.data?.error || "Could not open this employer's dashboard.",
        { title: "Dashboard" }
      );
    });
  };

  // Fetch Employers List
  useEffect(() => {
    axios
      .get(EMPLOYERS_LIST)
      .then((response) => {
        setEmployersData(response.data);
      })
      .catch((error) => console.error("Error fetching employers:", error));
  }, []);

  // Handle Accordion Click
  const handleExpansion = (id) => (event, isExpanded) => {
    if (isExpanded) {
      setExpanded(id);
      if (!selectedEmployerDetails[id]) {
        fetchEmployerDetails(id);
      }
    } else {
      setExpanded(null);
    }
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false); // Close the dialog
  };

  // Fetch Job Details for Selected Employer
  const fetchEmployerDetails = (id) => {
    axios
      .post(JOBS_LIST_BASED_ON_EMPLOYER, { code: id })
      .then((response) => {
        setSelectedEmployerDetails((prevState) => ({
          ...prevState,
          // API returns {"message": "No jobs..."} (not a list) when the employer has no jobs
          [id]: Array.isArray(response.data) ? response.data : [],
        }));
      })
      .catch((error) => {
        console.error("Error fetching employer details:", error);
        setSelectedEmployerDetails((prevState) => ({ ...prevState, [id]: [] }));
      });
  };

  // Pagination Handlers
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleRowClick = (job) => {
    setSelectedRow(job);
    // setSelectedJobCode(jobCode); // Set the selected job code
    setIsDialogOpen(true);
  };



  const handleChangeEmployerPage = (event, newPage) => {
    setEmployerPage(newPage);
  };

  const handleChangeEmployerRowsPerPage = (event) => {
    setEmployerRowsPerPage(parseInt(event.target.value, 10));
    setEmployerPage(0);
  };

  return (
    <Layout>
      <div>
        {employersData.map((employer) => (
          <Accordion
            key={employer.code}
            expanded={expanded === employer.code}
            onChange={handleExpansion(employer.code)}
            style={{
              marginBottom: "10px",
              borderRadius: "10px",
              boxShadow: "0px 2px 5px rgba(0,0,0,0.2)",
            }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              aria-controls={`panel${employer.code}-content`}
              id={`panel${employer.code}-header`}
              style={{
                backgroundColor: "#f5f5f5",
                borderRadius: "10px",
                padding: "10px 20px",
              }}
            >
              <Typography
                style={{
                  fontWeight: "bold",
                  fontSize: "1.1rem",
                  color: "#333",
                }}
              >
                {employer.company_name}
              </Typography>
              <div className="emp-actions">
                <Button
                  className="emp-btn emp-btn-dashboard"
                  variant="contained"
                  size="small"
                  disabled={opening === employer.code}
                  onClick={(e) => { e.stopPropagation(); openEmployerDashboard(employer); }}
                >
                  {opening === employer.code ? "Opening..." : "Dashboard"}
                </Button>
                <Button
                  className="emp-btn emp-btn-pan"
                  variant="outlined"
                  size="small"
                  onClick={(e) => { e.stopPropagation(); openDoc(employer.pan, "PAN Card"); }}
                >
                  PAN
                </Button>
                <Button
                  className="emp-btn emp-btn-reg"
                  variant="outlined"
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    openDoc(employer.registration_certificate, "Registration Certificate");
                  }}
                >
                  <Typography className="emp-btn-text">
                    Registration Certificate
                  </Typography>
                </Button>
                <Button
                  className="emp-btn emp-btn-gst"
                  variant="outlined"
                  size="small"
                  onClick={(e) => { e.stopPropagation(); openDoc(employer.gst_file, "GST Certificate"); }}
                >
                  GST
                </Button>
              </div>
            </AccordionSummary>
            <AccordionDetails style={{ padding: "20px" }}>
              <section className="emp-card">
                <header className="emp-card-head">
                  <span className="emp-card-head-icon"><CorporateFareIcon /></span>
                  <h3 className="emp-card-title">Employer Details</h3>
                  {employer.company_logo && (
                    <img
                      className="emp-card-logo"
                      src={employer.company_logo}
                      alt={`${employer.company_name} logo`}
                    />
                  )}
                </header>
                <div className="emp-card-body">
                  <div className="emp-grid-clip">
                    <div className="emp-grid">
                      {detailRows(employer).map((row) => (
                        <DetailCell key={row.label} {...row} />
                      ))}
                    </div>
                  </div>
                </div>
              </section>
              <Typography className="emp-section-title">Posted Jobs</Typography>
              <TableContainer
                component={Paper}
                style={{ borderRadius: "10px", overflow: "hidden" }}
              >
                <Table size="small">
                  <TableHead>
                    <TableRow style={{ backgroundColor: "#0077b6" }}>
                      <TableCell style={tableHeaderStyle}>Job Title</TableCell>
                      <TableCell style={tableHeaderStyle}>
                        Employment Type
                      </TableCell>
                      <TableCell style={tableHeaderStyle}>Skills</TableCell>
                      <TableCell style={tableHeaderStyle}>Salary</TableCell>
                      <TableCell style={tableHeaderStyle}>Location</TableCell>
                      <TableCell style={tableHeaderStyle}>Experience</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {selectedEmployerDetails[employer.code] ? (
                      selectedEmployerDetails[employer.code]
                        .slice(
                          page * rowsPerPage,
                          page * rowsPerPage + rowsPerPage
                        )
                        .map((job, i) => (
                          <TableRow
                            key={i}
                            style={{
                              backgroundColor:
                                i % 2 === 0 ? "#f9f9f9" : "#ffffff",
                              transition: "background 0.3s",
                            }}
                            onClick={() => handleRowClick(job)}
                            onMouseEnter={(e) =>
                              (e.currentTarget.style.backgroundColor =
                                "#e3f2fd")
                            }
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.backgroundColor =
                                i % 2 === 0 ? "#f9f9f9" : "#ffffff")
                            }
                          >
                            <TableCell style={tableCellStyle}>
                              {job.job_title}
                            </TableCell>
                            <TableCell style={tableCellStyle}>
                              {job.employment_type}
                            </TableCell>
                            <TableCell style={tableCellStyle}>
                              {job.skills}
                            </TableCell>
                            <TableCell style={tableCellStyle}>
                              ₹{job.salary_offered}
                            </TableCell>
                            <TableCell style={tableCellStyle}>
                              {job.location}, {job.state}
                            </TableCell>
                            <TableCell style={tableCellStyle}>
                              {job.experience_required} yrs
                            </TableCell>
                          </TableRow>
                        ))
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          style={{
                            textAlign: "center",
                            padding: "10px",
                            fontStyle: "italic",
                            color: "#555",
                          }}
                        >
                          Loading job details...
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
                {selectedRow && (
                  <OnboardCandidates
                    open={isDialogOpen}
                    onClose={handleCloseDialog}
                    selectedRow={selectedRow}
                  />
                )}
                {selectedEmployerDetails[employer.code] && (
                  <TablePagination
                    rowsPerPageOptions={[5, 10, 20]}
                    component="div"
                    count={selectedEmployerDetails[employer.code].length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    style={{
                      backgroundColor: "#f8f9fa",
                      borderTop: "1px solid #ddd",
                    }}
                  />
                )}
              </TableContainer>
            </AccordionDetails>
          </Accordion>
          
        ))}
        <TablePagination
          rowsPerPageOptions={[5, 10, 20]}
          component="div"
          count={employersData.length}
          rowsPerPage={employerRowsPerPage}
          page={employerPage}
          onPageChange={handleChangeEmployerPage}
          onRowsPerPageChange={handleChangeEmployerRowsPerPage}
          style={{
            backgroundColor: "#f8f9fa",
            borderTop: "1px solid #ddd",
          }}
        />
      </div>
      {viewer}
    </Layout>
  );
}

const tableCellStyle = {
  padding: "10px",
  textAlign: "center",
  fontSize: "0.9rem",
  borderBottom: "1px solid #ddd",
};

const tableHeaderStyle = {
  backgroundColor: "#000000", // Black background
  color: "#ffffff", // White text
  fontWeight: "bold",
  textTransform: "uppercase",
  padding: "14px",
  textAlign: "center",
  borderBottom: "3px solid #333333", // Dark grey bottom border for depth
};