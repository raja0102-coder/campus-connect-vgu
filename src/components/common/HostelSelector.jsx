import { getCampusHostelGroups, HOSTEL_CATEGORIES, inferHostelCategory } from '../../utils/hostels';

export function HostelSelector({
  campus,
  hostelCategory = '',
  hostelName = '',
  onChange,
  required = true,
  allowCustomFallback = true,
}) {
  const { boys, girls, other } = getCampusHostelGroups(campus);
  const hasStructuredHostels = boys.length > 0 || girls.length > 0 || other.length > 0;

  const showBoys = !hostelCategory || hostelCategory === 'Boys Hostel';
  const showGirls = !hostelCategory || hostelCategory === 'Girls Hostel';

  const handleCategoryChange = (nextCategory) => {
    let nextHostel = hostelName;
    if (nextCategory === 'Boys Hostel' && boys.length > 0 && !boys.includes(hostelName)) {
      nextHostel = boys[0];
    } else if (nextCategory === 'Girls Hostel' && girls.length > 0 && !girls.includes(hostelName)) {
      nextHostel = girls[0];
    }
    onChange({
      hostelCategory: nextCategory,
      hostelName: nextHostel,
    });
  };

  const handleHostelChange = (nextHostel) => {
    const inferred = inferHostelCategory(campus, nextHostel);
    onChange({
      hostelCategory: inferred || hostelCategory,
      hostelName: nextHostel,
    });
  };

  if (!hasStructuredHostels && allowCustomFallback) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Hostel Category
          </label>
          <select
            value={hostelCategory}
            onChange={(e) => onChange({ hostelCategory: e.target.value, hostelName })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="">Select category (Optional)</option>
            {HOSTEL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Hostel Name {required ? '*' : ''}
          </label>
          <input
            type="text"
            value={hostelName}
            onChange={(e) => onChange({ hostelCategory, hostelName: e.target.value })}
            placeholder="Enter hostel name"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            required={required}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          Hostel Category {required ? '*' : ''}
        </label>
        <select
          value={hostelCategory}
          onChange={(e) => handleCategoryChange(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          required={required}
        >
          <option value="">All Hostels (Boys &amp; Girls)</option>
          <option value="Boys Hostel">Boys Hostels ({boys.length})</option>
          <option value="Girls Hostel">Girls Hostels ({girls.length})</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          Select Hostel {required ? '*' : ''}
        </label>
        <select
          value={hostelName}
          onChange={(e) => handleHostelChange(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          required={required}
        >
          <option value="">Select hostel</option>
          {showBoys && boys.length > 0 && (
            <optgroup label="Boys Hostels">
              {boys.map((h) => (
                <option key={`boys-${h}`} value={h}>
                  {h}
                </option>
              ))}
            </optgroup>
          )}
          {showGirls && girls.length > 0 && (
            <optgroup label="Girls Hostels">
              {girls.map((h) => (
                <option key={`girls-${h}`} value={h}>
                  {h}
                </option>
              ))}
            </optgroup>
          )}
          {!hostelCategory && other.length > 0 && (
            <optgroup label="Campus Hostels">
              {other.map((h) => (
                <option key={`other-${h}`} value={h}>
                  {h}
                </option>
              ))}
            </optgroup>
          )}
        </select>
      </div>
    </div>
  );
}
