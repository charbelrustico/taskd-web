import { useEffect, useRef } from "react";

export function useFocusFirstError(
  fieldErrors?: Record<string, string[] | undefined>,
) {
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!fieldErrors) return;

    const firstField = Object.keys(fieldErrors).find(
      (field) => (fieldErrors[field]?.length ?? 0) > 0,
    );
    if (!firstField) return;

    const field = formRef.current?.elements.namedItem(firstField);
    if (field instanceof HTMLElement) field.focus();
  }, [fieldErrors]);

  return formRef;
}
