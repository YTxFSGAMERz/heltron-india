export interface JobPosition {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string; // e.g. "Full-time"
  experience: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  salaryRange: string;
}

export const JOB_OPENINGS: JobPosition[] = [
  {
    id: "lead-electrochemical-engineer",
    title: "Lead Electrochemical R&D Engineer",
    department: "R&D & Engineering",
    location: "Nelamangala Plant, Bengaluru",
    type: "Full-time",
    experience: "5–8 yrs",
    description: "Lead cutting-edge research in high-durability tubular positive plates, Hadi spine matrix optimization, and advanced lead-calcium-tin alloy microstructures for next-generation deep-cycle inverters.",
    responsibilities: [
      "Drive advanced electrochemical formulation for tubular positive plates and high-surface-area negative active material.",
      "Spearhead high-pressure Hadi casting spine matrix optimization to eliminate voids and boost cyclic corrosion resistance.",
      "Conduct impedance spectroscopy, cyclic voltammetry, and accelerated lifecycle degradation testing.",
      "Collaborate with the automated Nelamangala acid circulation and formation team to maximize single-pass battery efficiency.",
      "Author patent filings and technical design specifications for heavy-duty solar-plus-storage cells."
    ],
    requirements: [
      "M.Tech / Ph.D. in Electrochemical Engineering, Metallurgy, Chemical Engineering, or Materials Science.",
      "5–8 years hands-on experience in lead-acid or advanced electrochemical battery manufacturing & R&D.",
      "Deep understanding of antimony-free grids, lead-calcium-tin alloy formulation, and separator pore morphology.",
      "Proven track record with analytical test benches (Potentiostat, SEM, XRF, AAS)."
    ],
    salaryRange: "₹18,00,000 – ₹26,00,000 P.A. + Performance Bonus"
  },
  {
    id: "solar-epc-project-manager",
    title: "Senior Solar EPC Project Manager",
    department: "Solar Solutions",
    location: "Bengaluru Corporate HQ (JP Nagar)",
    type: "Full-time",
    experience: "4–7 yrs",
    description: "Orchestrate end-to-end commercial, industrial, and high-end residential rooftop solar installations across South India, managing DISCOM approvals, engineering deliverables, and on-time commissioning.",
    responsibilities: [
      "Lead project management for 10 kW to 2 MW rooftop solar installations from site survey to grid interconnection.",
      "Liaise with Karnataka DISCOMs (BESCOM, CHESCOM, MESCOM) and state nodal agencies for net-metering sanctions and CEIG clearances.",
      "Supervise structural design, electrical SLDs, string sizing, inverter clipping analysis, and balance of system (BOS) procurement.",
      "Manage site engineers and turnkey subcontractor crews to adhere to strict zero-harm safety standards.",
      "Implement real-time SCADA and IoT monitoring integrations for commissioned commercial clients."
    ],
    requirements: [
      "B.Tech / B.E. in Electrical & Electronics Engineering (EEE) or Renewable Energy Systems.",
      "4–7 years in solar PV project engineering and EPC site execution in India.",
      "Fluency with PVsyst, AutoCAD, Helioscope, and state net-metering regulatory frameworks.",
      "Strong vendor negotiation, budget reconciliation, and team leadership skills."
    ],
    salaryRange: "₹14,00,000 – ₹20,00,000 P.A. + Commission"
  },
  {
    id: "regional-dealer-manager",
    title: "Regional Dealer Development Manager (South Karnataka)",
    department: "Channel Sales",
    location: "Bengaluru / Mysuru / Hassan",
    type: "Full-time",
    experience: "3–6 yrs",
    description: "Expand and nurture Heltron's premier 1,200+ dealer and distributor network across South Karnataka, accelerating market penetration for tubular inverter batteries and solar hybrid systems.",
    responsibilities: [
      "Drive primary and secondary sales revenue across retail dealer networks in Bengaluru, Mysuru, Mandya, and Hassan.",
      "Appoint and onboard high-performing electrical, automotive, and solar hardware retail partners.",
      "Conduct dealer training meets, product launch workshops, and seasonal consumer promotional drives.",
      "Manage credit cycles, inventory turnarounds, dealer warranty claim settlements, and scheme disbursements.",
      "Gather ground intelligence on regional power deficit trends and seasonal demand surges."
    ],
    requirements: [
      "MBA / Bachelor's degree in Marketing, Business Administration, or Engineering.",
      "3–6 years proven channel sales experience in battery, inverter, solar, consumer electricals, or FMCG sectors.",
      "Deep understanding of distributor economics and dealer relationship dynamics in Karnataka.",
      "Willingness to travel extensively (60% field travel) with valid driver's license."
    ],
    salaryRange: "₹9,50,000 – ₹15,00,000 P.A. + Quarterly Incentive Pool"
  },
  {
    id: "qc-metallurgy-specialist",
    title: "Quality Control & Metallurgy Specialist",
    department: "Plant Operations",
    location: "Nelamangala Plant, Bengaluru",
    type: "Full-time",
    experience: "3–5 yrs",
    description: "Maintain rigid metallurgical quality assurance across raw ingot smelting, grid casting, and chemical formation lines adhering to BIS IS 13369 and ISO 9001:2015 standards.",
    responsibilities: [
      "Perform raw material purity audits via Optical Emission Spectrometry (OES) for 99.99% pure electrolytic lead.",
      "Inspect high-pressure spine casting for internal voids, grain boundary corrosion, and micro-cracking.",
      "Monitor paste density, acid specific gravity, temperature profiles, and formation tank parameters.",
      "Enforce BIS IS 13369, IS 16046, and CE audit compliance with detailed non-conformance root cause analyses (8D / 5-Why).",
      "Direct laboratory technician team across incoming, in-process, and finished goods testing stations."
    ],
    requirements: [
      "B.Tech / Diploma in Metallurgy, Materials Science, or Chemical Engineering.",
      "3–5 years QC/QA experience in heavy manufacturing, foundry, or battery production facilities.",
      "Expertise with OES calibration, metallurgical microscopes, and ASTM standard test methods.",
      "Six Sigma Green Belt or ISO Lead Auditor certification is preferred."
    ],
    salaryRange: "₹8,50,000 – ₹13,00,000 P.A. + Shift Allowance"
  },
  {
    id: "field-support-lead",
    title: "Customer Technical Field Support Lead",
    department: "HeltronCare",
    location: "Bengaluru / Hubballi",
    type: "Full-time",
    experience: "2–4 yrs",
    description: "Lead our premier doorstep support fleet delivering 4-hour SLA emergency service, inverter PCB diagnostic checks, and battery capacity recovery across North & Central Karnataka.",
    responsibilities: [
      "Oversee a dispatch team of 20+ mobile field technicians delivering rapid doorstep service.",
      "Perform tier-2 diagnostics on pure sine wave inverter microcontrollers, MOSFET switches, and hybrid solar charge controllers.",
      "Manage battery warranty health verifications using portable digital load testers and hydrometers.",
      "Train field staff on soft skills, safety PPE protocols, and CRM mobile app dispatch logging.",
      "Maintain customer satisfaction (CSAT) scores above 96% with rapid first-time fix rates."
    ],
    requirements: [
      "Diploma / B.E. in Electrical & Electronics, Electronics & Communication, or Instrumentation.",
      "2–4 years field service engineering experience in power backup, UPS, inverters, or telecom power.",
      "Strong hands-on PCB soldering, component troubleshooting, and multimeters/oscilloscope handling skills.",
      "Fluency in Kannada, English, and Hindi for frontline customer interaction."
    ],
    salaryRange: "₹6,50,000 – ₹10,00,000 P.A. + Mobile & Travel Perks"
  },
  {
    id: "automation-robotics-engineer",
    title: "Senior Industrial Automation & Robotics Engineer",
    department: "Plant Operations",
    location: "Nelamangala Plant, Bengaluru",
    type: "Full-time",
    experience: "4–7 yrs",
    description: "Architect and optimize automated robotic pick-and-place lines, PLC-controlled acid filling systems, and AGV pallet flow in our Industry 4.0 Nelamangala manufacturing plant.",
    responsibilities: [
      "Program, debug, and maintain Siemens & Allen-Bradley PLCs, SCADA screens, and robotic arms.",
      "Optimize cycle times on automated COS (Cast-On-Strap) plate burning and automated cell assembly lines.",
      "Implement machine vision inspection cameras for detecting micro-defects in cast spines and terminal posts.",
      "Coordinate planned preventative maintenance schedules to ensure 99.2% plant uptime.",
      "Lead plant safety sensor interlocks, emergency stop loops, and SIL-rated fail-safe circuits."
    ],
    requirements: [
      "B.Tech in Mechatronics, Robotics, Electrical, or Instrumentation Engineering.",
      "4–7 years in industrial robotics (KUKA / Fanuc / ABB) and PLC programming in continuous process plants.",
      "Proficiency in industrial Ethernet, Profinet, Modbus communication protocols.",
      "Demonstrated ability to drive OEE (Overall Equipment Effectiveness) improvements."
    ],
    salaryRange: "₹13,00,000 – ₹19,00,000 P.A."
  }
];
