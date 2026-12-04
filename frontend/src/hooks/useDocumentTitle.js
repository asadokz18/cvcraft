import { useEffect } from 'react';

export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · CVCraft` : 'CVCraft – Build Your CV. Shape Your Future.';
  }, [title]);
}
