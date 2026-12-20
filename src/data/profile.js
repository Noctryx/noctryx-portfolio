import { ACHIEVEMENTS } from "./achievements";
import { SKILL_GROUPS } from "./skills";
export const earned = ACHIEVEMENTS.filter((item) => item.earned).length;
export const skillCount = SKILL_GROUPS.flatMap((group) => group.skills).length;
export const email = "venky18142007@gmail.com";
export const resume = "/P_Venkata_Srinivas_Resume.pdf";
const now = new Date();
const year = now.getFullYear() - 2025 + Number(now.getMonth() >= 5);
export const academicYear =
  year >= 1 && year <= 4
    ? "Year " + year + " (estimated from June 2025)"
    : "Started June 2025";
export const timeline = [
  [
    "Jun 2025 – present",
    "B.Tech · Computer Science & Engineering (AI)",
    "Pydah College of Engineering, Kakinada. CGPA 8.65/10.",
  ],
  [
    "Nov 2024 – Apr 2025",
    "Full Stack Developer Intern",
    "Built responsive React components and Node.js services during a six-month remote internship. Worked with the team on REST APIs and database query performance.",
  ],
  [
    "Jun 2022 – Apr 2025",
    "Diploma · Computer Science Engineering (AIM)",
    "Pydah College of Engineering, Kakinada. Graduated with 86.28%.",
  ],
];
export const highlights = [
  [
    "Leadership",
    "Technical Lead for the AWS Student Builder Program and class representative. Mentored junior students.",
  ],
  [
    "Hackathons",
    "College-level award at CODESTORMS S-2. Submitted CivicPulse AI to VIBE2SHIP and participated in SRUJANA 2026.",
  ],
  [
    "Participation certificates",
    "AWS Student Builder Program and SRUJANA 2026.",
  ],
];
