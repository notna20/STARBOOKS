import { useEffect, useState } from "react";
import { fetchCollaborationCountsRequest } from "../api/collaboration";

export function useCollaborationBadges() {
  const [counts, setCounts] = useState({ notifications: 0, messages: 0 });
  useEffect(() => {
    let active = true;
    const refresh = () => fetchCollaborationCountsRequest().then((value) => active && setCounts(value));
    refresh();
    const timer = window.setInterval(refresh, 15000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);
  return counts;
}
