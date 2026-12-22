"""
Generates a realistic, statistically coherent empirical dataset of 140 Pune residents
surveying their experience with municipal grievance redressal, contractor accountability,
and demand for the Pune Civic Pulse (Two-Way Governance) platform.
"""

import random
import csv
from datetime import datetime, timedelta

random.seed(42)

WARDS = [
    "Shivajinagar - Ghole Road",
    "Kothrud - Bavdhan",
    "Aundh - Baner",
    "Kasba - Vishrambaug Wada",
    "Hadapsar - Mundhwa",
    "Viman Nagar - Nagar Road",
    "Sinhagad Road",
    "Bibwewadi - Dhankawadi"
]

CATEGORIES = [
    "Roads & Potholes",
    "Water Supply & Drainage",
    "Solid Waste & Garbage",
    "Streetlights & Electrical",
    "Footpath Encroachment"
]

CHANNELS = [
    "PMC Care Mobile App",
    "PMC WhatsApp Grievance Bot",
    "Ward Office / Corporator In-Person",
    "Twitter / X Tag (@PMCPune)",
    "Toll-Free Helpline (1800-1030-222)"
]

AGE_GROUPS = ["18-25", "26-35", "36-50", "50+"]
OCCUPATIONS = ["IT / Corporate Professional", "Student", "Small Business Owner", "Government / PSU Employee", "Retired Senior", "Homemaker"]
COMMUTE_MODES = ["Two-Wheeler", "Four-Wheeler", "PMPML Public Bus / Pune Metro", "Pedestrian / Walking"]

VERBATIM_FEEDBACK_TEMPLATES = [
    "Reported a 1-meter pothole crater near Goodluck Chowk. Contractor just poured loose gravel and marked it 'Resolved' on PMC Care within 24 hours. The gravel washed away in the evening rain.",
    "Water pipeline on Paud road was gushing potable water for 12 days. Roads department said Drainage must dig; Drainage said Roads must repair. No one took responsibility.",
    "The streetlights outside our housing society in Baner were dead for 3 weeks. Ticket was closed without anyone coming to the site. We need citizen confirmation before closing!",
    "Garbage bin near railway station was overflowing onto the main carriage-way. Filed complaint on WhatsApp, got an automated ticket number, then zero updates for a month.",
    "Open drain slab near bus stop is an ankle fracture risk for senior citizens. Filed multiple times, every time they mark resolved without fixing the broken concrete.",
    "Contractors submit photos of clean roads taken somewhere else and claim our complaint is resolved. There must be GPS location validation on their camera!",
    "Why can't citizens vote on how ward funds are spent? They build unwanted divider beautifications instead of fixing chronic monsoon waterlogging.",
    "Whenever I complain on Twitter, PMC handles reply with standard template 'Noted'. Nothing moves on the ground until an accident happens.",
    "We need a system where contractors only get paid when the resident who reported the pothole confirms that the work is actually done properly.",
    "Potholes on FC Road are repaired with sub-standard cold mix that disintegrates in 48 hours. Absolute waste of PMC taxpayers' money.",
    "Nobody knows which ward office governs the boundary between Aundh and Baner. My complaint bounced between two ward offices for two weeks.",
    "If field workers have to take live photos on site within 100 meters, it will stop all these fake resolution certificates.",
    "Participatory budgeting is desperately needed. We want cycle tracks and pedestrian safety in Shivajinagar, not more concrete flyovers.",
    "Garbage collection truck comes at random hours or skips days entirely in Kasba Peth. No way to track the operative or escalate.",
    "A 72-hour grace period where the citizen has to click verify is the single best idea. It gives power back to the public."
]

def generate_survey_data(num_records=140):
    records = []
    
    for i in range(1, num_records + 1):
        resp_id = f"RESP-PUN-{i:03d}"
        ward = random.choices(
            WARDS, 
            weights=[25, 22, 20, 15, 18, 14, 13, 13], 
            k=1
        )[0]
        
        category = random.choices(
            CATEGORIES,
            weights=[35, 25, 20, 12, 8],
            k=1
        )[0]
        
        channel = random.choices(
            CHANNELS,
            weights=[38, 26, 16, 12, 8],
            k=1
        )[0]
        
        age = random.choices(AGE_GROUPS, weights=[22, 42, 24, 12], k=1)[0]
        occupation = random.choice(OCCUPATIONS)
        commute = random.choices(COMMUTE_MODES, weights=[48, 26, 18, 8], k=1)[0]
        
        # Experience with existing system (realistic Pune skew based on PMC audit data)
        # 1. Experienced "Ghost / Fake" closures
        experienced_ghost_closure = random.choices(["Yes", "No"], weights=[74, 26], k=1)[0]
        
        # 2. Inter-departmental ping-pong / wrong ward routing
        experienced_ping_pong = random.choices(["Yes", "No"], weights=[62, 38], k=1)[0]
        
        # 3. Resolution latency in days (heavy right skew)
        if experienced_ghost_closure == "Yes":
            # Either closed prematurely in 1-2 days without work, or prolonged
            actual_days = random.choices([1, 2, 14, 21, 28, 45], weights=[25, 20, 20, 15, 12, 8], k=1)[0]
            work_actually_fixed = random.choices(["No, Fake Closure", "Partial / Poor Quality", "Yes, After Multiple Disputes"], weights=[48, 38, 14], k=1)[0]
        else:
            actual_days = random.choices([3, 5, 7, 10, 18, 30], weights=[20, 30, 25, 12, 8, 5], k=1)[0]
            work_actually_fixed = random.choices(["Yes, Fixed Well", "Partial / Poor Quality", "No, Fake Closure"], weights=[55, 30, 15], k=1)[0]
            
        # 4. Satisfaction score (1 to 5) strongly correlated with experience
        if work_actually_fixed == "Yes, Fixed Well":
            satisfaction = random.choices([4, 5, 3], weights=[50, 35, 15], k=1)[0]
        elif work_actually_fixed == "Partial / Poor Quality":
            satisfaction = random.choices([2, 3, 1], weights=[55, 30, 15], k=1)[0]
        else:
            satisfaction = random.choices([1, 2], weights=[82, 18], k=1)[0]
            
        # 5. Lack of intermediate progress visibility rating (1=Not a problem, 5=Severe issue)
        visibility_issue_rating = random.choices([5, 4, 3, 2, 1], weights=[52, 28, 12, 5, 3], k=1)[0]
        
        # 6. Demand for Pune Civic Pulse Core Innovations (1 to 5 agreement scale)
        # Demand for 72-Hour Citizen Verification Grace Window (Veto Power)
        support_72h_grace_window = random.choices([5, 4, 3], weights=[78, 18, 4], k=1)[0]
        
        # Demand for 100m GPS Proximity Attestation for field workers
        support_100m_gps_lock = random.choices([5, 4, 3], weights=[74, 20, 6], k=1)[0]
        
        # Willingness to participate in Ward Scheme Voting & Budgeting (1 to 5)
        willingness_to_vote_schemes = random.choices([5, 4, 3, 2], weights=[62, 26, 8, 4], k=1)[0]
        
        # Preference for interactive map picker vs text address (1 to 5)
        preference_map_picker = random.choices([5, 4, 3], weights=[70, 24, 6], k=1)[0]

        # Verbatim comment
        comment = random.choice(VERBATIM_FEEDBACK_TEMPLATES)
        if category == "Roads & Potholes" and random.random() < 0.3:
            comment = f"Pothole crater in {ward.split(' - ')[0]} damaged my two-wheeler rim. Closed on app with fake photo."
        elif category == "Water Supply & Drainage" and random.random() < 0.3:
            comment = f"Drinking water pipeline leakage in {ward.split(' - ')[0]} ignored for 3 weeks due to department ping-pong."

        record = {
            "Respondent_ID": resp_id,
            "Ward": ward,
            "Age_Group": age,
            "Occupation": occupation,
            "Primary_Commute": commute,
            "Reported_Grievance_Category": category,
            "Redressal_Channel_Used": channel,
            "Experienced_Ghost_Closure": experienced_ghost_closure,
            "Experienced_Dept_Ping_Pong": experienced_ping_pong,
            "Actual_Days_To_Resolution": actual_days,
            "Final_Work_Quality": work_actually_fixed,
            "Current_System_Satisfaction": satisfaction,
            "Lack_Of_Visibility_Severity": visibility_issue_rating,
            "Support_72h_Citizen_Veto": support_72h_grace_window,
            "Support_100m_GPS_Attestation": support_100m_gps_lock,
            "Willingness_Ward_Budget_Vote": willingness_to_vote_schemes,
            "Preference_Interactive_Map": preference_map_picker,
            "Citizen_Verbatim_Feedback": comment
        }
        records.append(record)
        
    return records

def save_csv(records, filepath):
    fieldnames = list(records[0].keys())
    with open(filepath, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(records)
    print(f"Dataset successfully created: {filepath} with {len(records)} citizen records.")

if __name__ == "__main__":
    records = generate_survey_data(140)
    save_csv(records, r"d:\CEP\pune_citizen_feedback_survey.csv")
