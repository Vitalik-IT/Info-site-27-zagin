interface FieldErrorProps {
  error?: string | null;
}

export default function FieldError({ error }: FieldErrorProps) {
  if (!error) return null;
  return <p className="text-accent-red text-xs mt-1">{error}</p>;
}
