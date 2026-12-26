export function YesNoField({ name, initial, required = true }: {
  name: "seasonPass" | "osvMember"
  initial?: number | null
  required?: boolean
}) {
  return (
    <fieldset style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
      <legend style={{ fontSize: 14, fontWeight: 700, padding: 0 }}>
        {name === "seasonPass" ? "Saisonkarte vorhanden?" : "ÖSV-Mitglied bei einem anderen Verein?"}{required && " *"}
      </legend>
      <div style={{ display: "flex", gap: 28, marginTop: 8 }}>
        {(["Ja", "Nein"] as const).map(answer => (
          <label key={answer} style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 40, cursor: "pointer" }}>
            <input
              type="radio"
              name={name}
              value={answer === "Ja" ? "yes" : "no"}
              defaultChecked={initial === (answer === "Ja" ? 1 : 0)}
              required={required}
              style={{ width: 18, height: 18, padding: 0, minHeight: 0, appearance: "auto", accentColor: "var(--primary)" }}
            />
            {answer}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
