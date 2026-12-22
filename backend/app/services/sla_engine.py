from datetime import datetime, timedelta, timezone
from app.models.department import Department
from app.models.issue import IssuePriority

def calculate_sla_deadline(department: Department, priority: IssuePriority) -> datetime:
    """
    Calculates the SLA target completion deadline based on department default SLA and priority level.
    - Emergency: 25% of standard SLA time (minimum 2 hours)
    - High: 50% of standard SLA time
    - Medium: 100% standard SLA time
    - Low: 150% standard SLA time
    """
    base_hours = department.sla_hours_default if department else 48
    
    if priority == IssuePriority.EMERGENCY:
        hours = max(2, int(base_hours * 0.25))
    elif priority == IssuePriority.HIGH:
        hours = max(4, int(base_hours * 0.5))
    elif priority == IssuePriority.LOW:
        hours = int(base_hours * 1.5)
    else:
        hours = base_hours

    return datetime.now(timezone.utc) + timedelta(hours=hours)

def is_sla_breached(deadline: datetime) -> bool:
    if not deadline:
        return False
    # Ensure both are timezone-aware or naive comparison
    now = datetime.now(timezone.utc)
    if deadline.tzinfo is None:
        deadline = deadline.replace(tzinfo=timezone.utc)
    return now > deadline
