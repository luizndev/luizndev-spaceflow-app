interface Targeted {
  formIds: string[]
}

export function chooseTemplates<Template extends Targeted>(
  templates: Template[],
  formId?: string,
) {
  const specific = templates.filter(
    ({ formIds }) => formId && formIds.includes(formId),
  )
  return specific.length > 0
    ? specific
    : templates.filter(({ formIds }) => formIds.length === 0)
}
