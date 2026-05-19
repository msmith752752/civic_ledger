from typing import List, Dict, Any


STATUS_LABELS = {
    "pending":     "Pending",
    "fulfilled":   "Fulfilled",
    "partial":     "Partially fulfilled",
    "unfulfilled": "Unfulfilled",
}


def get_all_statements(feed_items: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Flatten all statements across all issues into a single list,
    enriched with the parent issue title and id."""
    results = []
    for item in feed_items:
        for stmt in item.get("statements", []):
            results.append({
                **stmt,
                "issue_id":    item["id"],
                "issue_title": item["issue_title"],
                "topic":       item["topic"],
                "location":    item["location"],
            })
    return results


def get_statements_by_entity(
    feed_items: List[Dict[str, Any]], entity_id: str
) -> List[Dict[str, Any]]:
    """Return all statements made by a specific entity."""
    all_stmts = get_all_statements(feed_items)
    return [s for s in all_stmts if s.get("entity_id") == entity_id]


def get_statements_by_status(
    feed_items: List[Dict[str, Any]], status: str
) -> List[Dict[str, Any]]:
    """Return all statements filtered by accountability status."""
    all_stmts = get_all_statements(feed_items)
    return [s for s in all_stmts if s.get("status") == status]


def get_statement_summary(feed_items: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Return aggregate counts across all statement statuses."""
    all_stmts = get_all_statements(feed_items)
    counts: Dict[str, int] = {
        "pending": 0,
        "fulfilled": 0,
        "partial": 0,
        "unfulfilled": 0,
    }
    for stmt in all_stmts:
        status = stmt.get("status", "pending")
        if status in counts:
            counts[status] += 1
    return {
        "total": len(all_stmts),
        "by_status": counts,
        "status_labels": STATUS_LABELS,
    }
