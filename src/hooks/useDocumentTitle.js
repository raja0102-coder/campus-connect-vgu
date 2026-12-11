import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — Campus Connect` : 'Campus Connect — By Students, For Students.';
  }, [title]);
}
