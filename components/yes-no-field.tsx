export function ChoiceField({ name, initial, required = true }: {
  name: "seasonPass" | "osvMember" | "schoolClass"
  initial?: number | null
  required?: boolean
}) {
  const school = name === "schoolClass"
  const options = school
    ? [1, 2, 3, 4].map(n => ({ label: n + ". Klasse", value: String(n), stored: n }))
    : [{ label: "Ja", value: "yes", stored: 1 }, { label: "Nein", value: "no", stored: 0 }]
  return (
    <fieldset className={school ? "full" : undefined} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
      <legend style={{ fontSize: 14, fontWeight: 700, padding: 0 }}>
        {school ? "Volksschulklasse" : name === "seasonPass" ? "Saisonkarte vorhanden?" : "ÖSV-Mitglied bei einem anderen Verein?"}{required && " *"}
      </legend>
      <div style={{ display: school ? "grid" : "flex", gridTemplateColumns: "repeat(auto-fit, minmax(124px, 1fr))", gap: school ? "4px 12px" : 28, marginTop: 8 }}>
        {options.map(({ label, value, stored }) => (
          <label key={value} style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 40, cursor: "pointer" }}>
            <input
              type="radio"
              name={name}
              value={value}
              defaultChecked={initial === stored}
              required={required}
              style={{ width: 18, height: 18, padding: 0, minHeight: 0, appearance: "auto", accentColor: "var(--primary)" }}
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
