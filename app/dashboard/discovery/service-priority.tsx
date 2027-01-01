// Use the exact service_category values accepted by Discovery.
const primary = [
  "agentic AI development",
  "AI agents and multi-agent systems",
  "AI/ML software development",
  "generative AI applications",
  "LLM integration and development",
  "AI-powered business automation",
  "AI chatbots and virtual assistants",
  "AI integration into existing software",
  "RAG-based applications",
  "machine learning and predictive analytics",
];

const secondary = [
  "website development",
  "web application development",
  "mobile application development",
  "custom software development",
  "e-commerce development",
  "Shopify development",
  "WordPress development",
  "SEO services",
  "website redesign",
  "website maintenance",
  "frontend development",
  "backend development",
  "full-stack development",
  "software developers",
  "development agencies",
];

export function priorityOf(category: string) {
  return primary.includes(category) ? "Primary" : "Secondary";
}

export function PriorityBadge({ category }: { category: string }) {
  const priority = priorityOf(category);
  const colors = priority === "Primary" ? "bg-selected text-on-action" : "border border-divider bg-surface text-muted";
  return <span className={"inline-flex rounded-full px-2 py-0.5 text-label font-medium " + colors}>{priority}</span>;
}

export function CategoryField({ current }: { current: string }) {
  return (
    <label className="min-w-0">Service category
      <select className="field" required name="service_category" defaultValue={current}>
        {!primary.includes(current) && !secondary.includes(current) && (
          <option value={current}>{current} (current)</option>
        )}
        <optgroup label="Primary · AI/ML and agentic AI">
          {primary.map(category => <option key={category} value={category}>{category}</option>)}
        </optgroup>
        <optgroup label="Secondary · Traditional services">
          {secondary.map(category => <option key={category} value={category}>{category}</option>)}
        </optgroup>
      </select>
    </label>
  );
}
