export const HOSTEL_CATEGORIES = ['Boys Hostel', 'Girls Hostel'];

export function getCampusHostelGroups(campus) {
  if (!campus) {
    return { boys: [], girls: [], other: [] };
  }

  const boys = Array.isArray(campus.boys_hostels) ? campus.boys_hostels.filter(Boolean) : [];
  const girls = Array.isArray(campus.girls_hostels) ? campus.girls_hostels.filter(Boolean) : [];
  const combinedSet = new Set([...boys, ...girls]);
  const other = (Array.isArray(campus.hostels) ? campus.hostels : []).filter(
    (h) => h && !combinedSet.has(h)
  );

  return { boys, girls, other };
}

export function inferHostelCategory(campus, hostelName) {
  if (!campus || !hostelName) return '';
  const { boys, girls } = getCampusHostelGroups(campus);
  if (boys.includes(hostelName)) return 'Boys Hostel';
  if (girls.includes(hostelName)) return 'Girls Hostel';
  return '';
}

export function sortCampusesVguFirst(campuses = []) {
  return [...campuses].sort((a, b) => {
    const aIsVgu =
      a.short_code === 'VGU' ||
      (a.name || '').toLowerCase().includes('vivekananda global university');
    const bIsVgu =
      b.short_code === 'VGU' ||
      (b.name || '').toLowerCase().includes('vivekananda global university');
    if (aIsVgu && !bIsVgu) return -1;
    if (!aIsVgu && bIsVgu) return 1;
    return (a.name || '').localeCompare(b.name || '');
  });
}
