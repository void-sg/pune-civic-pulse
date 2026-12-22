const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export interface Ward {
  ward_id: string;
  ward_name: string;
  ward_number: number;
  office_address?: string;
  contact_phone?: string;
  officer_in_charge?: string;
}

export interface Department {
  department_id: string;
  name: string;
  code: string;
  sla_hours_default: number;
  contact_email: string;
}

export interface IssueMedia {
  media_id: string;
  media_url: string;
  media_type: string;
  is_resolution_proof: boolean;
  uploaded_latitude?: number;
  uploaded_longitude?: number;
  uploaded_at: string;
}

export interface IssueTimeline {
  timeline_id: string;
  actor_id?: string;
  previous_status?: string;
  new_status: string;
  comment?: string;
  created_at: string;
}

export interface Issue {
  issue_id: string;
  title: string;
  description: string;
  status: "submitted" | "triage" | "assigned" | "in_progress" | "pending_verification" | "resolved" | "disputed" | "rejected" | "escalated";
  priority: "low" | "medium" | "high" | "emergency";
  latitude: number;
  longitude: number;
  address_text?: string;
  upvotes_count: number;
  ward_name?: string;
  department_name?: string;
  reporter_name?: string;
  sla_deadline?: string;
  is_sla_breached?: boolean;
  created_at: string;
  resolved_at?: string;
  media: IssueMedia[];
  timeline: IssueTimeline[];
}

export interface PollOption {
  option_id: string;
  poll_id: string;
  option_text: string;
  votes_count: number;
}

export interface Poll {
  poll_id: string;
  title: string;
  description: string;
  target_ward_name?: string;
  status: "draft" | "active" | "closed";
  start_time: string;
  end_time: string;
  options: PollOption[];
  total_votes: number;
  has_voted?: boolean;
}

export interface Proposal {
  proposal_id: string;
  author_name?: string;
  ward_name?: string;
  title: string;
  proposal_body: string;
  upvote_count: number;
  government_response?: string;
  is_adopted: boolean;
  created_at: string;
}

// Fallback seed data in case backend server is offline
export const FALLBACK_ISSUES: Issue[] = [
  {
    issue_id: "iss-1",
    title: "Severe Pothole Cluster near Goodluck Cafe, FC Road",
    description: "Deep asphalt crater formed post-monsoon causing two-wheeler skids opposite Goodluck Chowk.",
    status: "in_progress",
    priority: "high",
    latitude: 18.5284,
    longitude: 73.8425,
    address_text: "Fergusson College Rd, Deccan Gymkhana, Pune 411004",
    upvotes_count: 28,
    ward_name: "Shivajinagar - Ghole Road",
    department_name: "Roads & Pavements Department",
    reporter_name: "Aarav Sharma",
    sla_deadline: new Date(Date.now() + 18 * 3600000).toISOString(),
    is_sla_breached: false,
    created_at: new Date(Date.now() - 6 * 3600000).toISOString(),
    media: [
      {
        media_id: "m-1",
        media_url: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=60",
        media_type: "image",
        is_resolution_proof: false,
        uploaded_at: new Date(Date.now() - 6 * 3600000).toISOString(),
      }
    ],
    timeline: [
      {
        timeline_id: "t-1",
        new_status: "submitted",
        comment: "Complaint registered via citizen portal.",
        created_at: new Date(Date.now() - 6 * 3600000).toISOString(),
      },
      {
        timeline_id: "t-2",
        previous_status: "submitted",
        new_status: "in_progress",
        comment: "Assigned to Ramesh Shinde (Junior Engineer, Roads). Tar mixture truck scheduled.",
        created_at: new Date(Date.now() - 2 * 3600000).toISOString(),
      }
    ]
  },
  {
    issue_id: "iss-2",
    title: "Overflowing Public Waste Bins near Karve Statue",
    description: "Garbage has spilled over into the primary pedestrian walkway for two days.",
    status: "submitted",
    priority: "medium",
    latitude: 18.5020,
    longitude: 73.8150,
    address_text: "Karve Rd, Kothrud, Pune 411038",
    upvotes_count: 14,
    ward_name: "Kothrud - Bavdhan",
    department_name: "Solid Waste & Sanitation Department",
    reporter_name: "Meera Joshi",
    sla_deadline: new Date(Date.now() + 20 * 3600000).toISOString(),
    is_sla_breached: false,
    created_at: new Date(Date.now() - 4 * 3600000).toISOString(),
    media: [
      {
        media_id: "m-2",
        media_url: "https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=800&auto=format&fit=crop&q=60",
        media_type: "image",
        is_resolution_proof: false,
        uploaded_at: new Date(Date.now() - 4 * 3600000).toISOString(),
      }
    ],
    timeline: [
      {
        timeline_id: "t-3",
        new_status: "submitted",
        comment: "Ticket registered by citizen.",
        created_at: new Date(Date.now() - 4 * 3600000).toISOString(),
      }
    ]
  },
  {
    issue_id: "iss-3",
    title: "Non-Functional Streetlights on Baner High Street",
    description: "Entire stretch of 8 streetlights between Balewadi Phata and High Street is pitch dark at night.",
    status: "assigned",
    priority: "medium",
    latitude: 18.5601,
    longitude: 73.7885,
    address_text: "Baner High St, Baner, Pune 411045",
    upvotes_count: 35,
    ward_name: "Aundh - Baner",
    department_name: "Street Lighting & Electrical Department",
    reporter_name: "Rohit Nair",
    sla_deadline: new Date(Date.now() + 14 * 3600000).toISOString(),
    is_sla_breached: false,
    created_at: new Date(Date.now() - 10 * 3600000).toISOString(),
    media: [
      {
        media_id: "m-3",
        media_url: "https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=800&auto=format&fit=crop&q=60",
        media_type: "image",
        is_resolution_proof: false,
        uploaded_at: new Date(Date.now() - 10 * 3600000).toISOString(),
      }
    ],
    timeline: [
      {
        timeline_id: "t-4",
        new_status: "submitted",
        comment: "Complaint lodged.",
        created_at: new Date(Date.now() - 10 * 3600000).toISOString(),
      },
      {
        timeline_id: "t-5",
        previous_status: "submitted",
        new_status: "assigned",
        comment: "Forwarded to Electrical Contractor team for bulb & wiring inspection.",
        created_at: new Date(Date.now() - 5 * 3600000).toISOString(),
      }
    ]
  },
  {
    issue_id: "iss-4",
    title: "High-Pressure Main Pipeline Leakage near Shaniwar Wada",
    description: "Clean potable water continuously flooding the street near the Delhi Darwaza gate.",
    status: "resolved",
    priority: "emergency",
    latitude: 18.5196,
    longitude: 73.8553,
    address_text: "Shaniwar Peth, Kasba Peth, Pune 411030",
    upvotes_count: 52,
    ward_name: "Kasba Peth - Vishrambaug Wada",
    department_name: "Water Supply & Sewage Department",
    reporter_name: "Pooja Kulkarni",
    sla_deadline: new Date(Date.now() - 12 * 3600000).toISOString(),
    is_sla_breached: false,
    created_at: new Date(Date.now() - 24 * 3600000).toISOString(),
    resolved_at: new Date(Date.now() - 8 * 3600000).toISOString(),
    media: [
      {
        media_id: "m-4",
        media_url: "https://images.unsplash.com/photo-1584467735871-8e85353a8413?w=800&auto=format&fit=crop&q=60",
        media_type: "image",
        is_resolution_proof: false,
        uploaded_at: new Date(Date.now() - 24 * 3600000).toISOString(),
      },
      {
        media_id: "m-5",
        media_url: "https://images.unsplash.com/photo-1541888946425-d0fbb186c5f9?w=800&auto=format&fit=crop&q=60",
        media_type: "image",
        is_resolution_proof: true,
        uploaded_latitude: 18.5198,
        uploaded_longitude: 73.8552,
        uploaded_at: new Date(Date.now() - 8 * 3600000).toISOString(),
      }
    ],
    timeline: [
      {
        timeline_id: "t-6",
        new_status: "submitted",
        comment: "Emergency leak report submitted.",
        created_at: new Date(Date.now() - 24 * 3600000).toISOString(),
      },
      {
        timeline_id: "t-7",
        previous_status: "in_progress",
        new_status: "resolved",
        comment: "Emergency gasket valve replaced and sealed. GPS photo verified at 24m distance.",
        created_at: new Date(Date.now() - 8 * 3600000).toISOString(),
      }
    ]
  }
];

export const FALLBACK_DEPARTMENTS: Department[] = [
  { department_id: "d-1", name: "Roads & Pavements Department", code: "ROADS", sla_hours_default: 48, contact_email: "roads@pune.gov.in" },
  { department_id: "d-2", name: "Solid Waste & Sanitation Department", code: "SAN", sla_hours_default: 24, contact_email: "sanitation@pune.gov.in" },
  { department_id: "d-3", name: "Street Lighting & Electrical Department", code: "LIGHT", sla_hours_default: 24, contact_email: "lighting@pune.gov.in" },
  { department_id: "d-4", name: "Water Supply & Sewage Department", code: "WATER", sla_hours_default: 12, contact_email: "water@pune.gov.in" },
];

export const FALLBACK_WARDS: Ward[] = [
  { ward_id: "w-1", ward_name: "Shivajinagar - Ghole Road", ward_number: 1, office_address: "Ghole Road, Shivajinagar", contact_phone: "+91 20 2553 1234" },
  { ward_id: "w-2", ward_name: "Kothrud - Bavdhan", ward_number: 2, office_address: "Karve Statue, Kothrud", contact_phone: "+91 20 2544 5678" },
  { ward_id: "w-3", ward_name: "Kasba Peth - Vishrambaug Wada", ward_number: 3, office_address: "Shanipar, Kasba Peth", contact_phone: "+91 20 2445 9012" },
  { ward_id: "w-4", ward_name: "Aundh - Baner", ward_number: 4, office_address: "ITI Road, Aundh", contact_phone: "+91 20 2588 3456" },
  { ward_id: "w-5", ward_name: "Viman Nagar - Nagar Road", ward_number: 5, office_address: "Wadgaon Sheri Road", contact_phone: "+91 20 2663 7890" },
  { ward_id: "w-6", ward_name: "Hadapsar - Mundhwa", ward_number: 6, office_address: "Gadital, Hadapsar", contact_phone: "+91 20 2687 2345" },
];

export const FALLBACK_POLLS: Poll[] = [
  {
    poll_id: "p-1",
    title: "Proposed PMC Electric Feeder Bus Route: Kothrud Stand to Deccan Gymkhana",
    description: "The PMC Transport Division is planning a dedicated low-floor AC electric bus shuttle every 7 minutes connecting Paud Road to Deccan Gymkhana Metro station. We invite citizen feedback on route viability.",
    target_ward_name: "Kothrud - Bavdhan",
    status: "active",
    start_time: new Date(Date.now() - 48 * 3600000).toISOString(),
    end_time: new Date(Date.now() + 12 * 86400000).toISOString(),
    total_votes: 252,
    has_voted: false,
    options: [
      { option_id: "opt-1", poll_id: "p-1", option_text: "Strongly Support (Frequency is key)", votes_count: 142 },
      { option_id: "opt-2", poll_id: "p-1", option_text: "Support, but extend route to Karvenagar", votes_count: 89 },
      { option_id: "opt-3", poll_id: "p-1", option_text: "Oppose (Prioritize fixing cycling paths instead)", votes_count: 21 },
    ]
  }
];

export const FALLBACK_PROPOSALS: Proposal[] = [
  {
    proposal_id: "prop-1",
    author_name: "Aarav Sharma",
    ward_name: "Shivajinagar - Ghole Road",
    title: "Install Raised Tabletop Pedestrian Crosswalks on FC Road & JM Road",
    proposal_body: "Pedestrians face high vehicle speeds while crossing between Goodluck Cafe and Modern College. Raised tabletop crossings with solar-lit cat-eyes will calm traffic and make Deccan Gymkhana pedestrian-friendly.",
    upvote_count: 87,
    government_response: "PMC Road Department is inspecting traffic count at Goodluck Chowk; proposal submitted to the Urban Mobility Committee for tender.",
    is_adopted: true,
    created_at: new Date(Date.now() - 72 * 3600000).toISOString(),
  }
];

export async function fetchIssues(): Promise<Issue[]> {
  try {
    const res = await fetch(`${API_BASE}/issues/`, { cache: "no-store" });
    if (!res.ok) throw new Error("Backend not reachable");
    return await res.json();
  } catch {
    return FALLBACK_ISSUES;
  }
}

export async function fetchDepartments(): Promise<Department[]> {
  try {
    const res = await fetch(`${API_BASE}/departments/`, { cache: "no-store" });
    if (!res.ok) throw new Error("Backend not reachable");
    return await res.json();
  } catch {
    return FALLBACK_DEPARTMENTS;
  }
}

export async function fetchWards(): Promise<Ward[]> {
  try {
    const res = await fetch(`${API_BASE}/wards/`, { cache: "no-store" });
    if (!res.ok) throw new Error("Backend not reachable");
    return await res.json();
  } catch {
    return FALLBACK_WARDS;
  }
}

export async function fetchPolls(token?: string): Promise<Poll[]> {
  try {
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}/polls/`, { headers, cache: "no-store" });
    if (!res.ok) throw new Error("Backend not reachable");
    return await res.json();
  } catch {
    return FALLBACK_POLLS;
  }
}

export async function fetchProposals(): Promise<Proposal[]> {
  try {
    const res = await fetch(`${API_BASE}/proposals/`, { cache: "no-store" });
    if (!res.ok) throw new Error("Backend not reachable");
    return await res.json();
  } catch {
    return FALLBACK_PROPOSALS;
  }
}
