// Disability types used when posting a job (employer) and registering (job seeker).
// Spelling matches the stored values exactly, so filtering works on existing jobs.
export const DISABILITY_OPTIONS = [
  "Blindness",
  "Low vision",
  "Leprosoy cured persons",
  "Locomotor Disability",
  "Intellectual Disability",
  "Cerebral Palsy",
  "Specific Learning Disabilities",
  "Mental Illness",
  "Speech and Language disability",
  "Hearing Impairment(Deaf and Hard of Hearing)",
  "Muscular Dystrophy",
  "Dwarfism",
  "Acid Attack Victim",
  "Parkinson disease",
  "Multiple Sclerosis",
  "Thalassemia",
  "Hemophilia",
  "Sickle Cell disease",
  "Autism Spectrum Disorder",
  "Chronic Neurological conditions",
  "Multiple Disabililties including Deaf, Blindess",
  "Down Syndrome",
  "Epilepsy",
  "Spinal Cord Injury",
  "Others",
];

const norm = (s) => String(s || "").toLowerCase().replace(/\s+/g, " ").trim();

// Does this job accept the given disability? (the job's field is a comma separated list,
// but some names contain commas themselves, so we search for the name instead of splitting)
export const jobAcceptsDisability = (job, disability) =>
  !disability || norm(job.disability_eligible).includes(norm(disability));

// The disability names listed on a job, for showing as tags.
export const jobDisabilities = (job) => {
  const text = norm(job.disability_eligible);
  if (!text) return [];
  const found = DISABILITY_OPTIONS.filter((d) => text.includes(norm(d)));
  return found.length ? found : [String(job.disability_eligible).trim()];
};

// Map a job seeker's saved profile disability onto one of the option names (or "").
export const matchDisabilityOption = (value) => {
  const v = norm(value);
  if (!v) return "";
  return DISABILITY_OPTIONS.find((d) => norm(d) === v) || DISABILITY_OPTIONS.find((d) => v.includes(norm(d)) || norm(d).includes(v)) || "";
};
