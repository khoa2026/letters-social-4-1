function CalloutWrap({
  number,
  type = "practice",
  title,
  description,
  active = false,
  focused = false,
  onDark = false,
  layout = "inline-top",
  align = "left",
  className = "",
  children,
}) {
  const classes = [
    "callout-wrap",
    active ? "is-annotated" : "",
    active ? `callout-${type}` : "",
    active ? `callout-layout-${layout}` : "",
    active ? `callout-align-${align}` : "",
    onDark ? "callout-on-dark" : "",
    focused ? "is-callout-focused" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div id={active ? `callout-feature-${number}` : undefined} className={classes}>
      {active && (
        <div
          className={`callout-note callout-note-${type}`}
          role="note"
          aria-label={`Chú thích ${number}: ${title} - ${description}`}
        >
          <div className="callout-note-text">
            <strong>
              {number}. {title}
            </strong>
            <span>{description}</span>
          </div>
        </div>
      )}

      <div className="callout-target">
        {children}
        {active && (
          <span
            className={`callout-pin callout-pin-${type}`}
            aria-hidden="true"
          >
            {number}
          </span>
        )}
      </div>
    </div>
  );
}

export default CalloutWrap;
